import { describe, expect, it } from 'vitest';
import type { DividendScheduleSnapshot } from '@/shared/constants/dividendSchedule';
import {
  EX_DATE_GUIDE_COPY,
  MONTHLY_PAY_GUIDE_COPY,
  buildExDateGuide,
  buildMonthlyPayGuide,
  kstCalendarDate,
  monthlyPayerTickers
} from '@/shared/lib/dividendDates';
import { renderExDatesDocument, renderMonthlyPayDocument } from '@/server/handlers/DividendDatesHtml';

/**
 * 이번 달 배당락일 지면(2026-12-11) — "12월 배당락일" 검색의 답. 잠그는 것:
 * - 소개 페이지가 있는 종목만, 이번 달 · 다음 달 이후 · 지난달로 나눠 배당락일 순(같은 날은 티커 순).
 * - 다다음 달 이전(지난달보다 오래된) 배당은 싣지 않는다.
 * - 1월이면 지난달은 전년 12월이다.
 * - 월배당 지면은 종목마다 가장 가까운 배당 한 건(발표된 다음 배당 > 최근 배당).
 * - "오늘"은 한국 시각이다(서버는 UTC).
 * - 크롤러 본문은 종목 링크 · 표 · FAQ 구조화 데이터를 싣는다.
 */
const event = (ticker: string, exDate: string, payDate: string | null = null, amount = 0.5) => ({
  ticker,
  exDate,
  payDate,
  amount,
  announcedDate: null
});

const snapshot = (dividends: DividendScheduleSnapshot['dividends']): DividendScheduleSnapshot => ({
  generatedAt: '2026-12-10',
  rangeStart: '2026-09-01',
  rangeEnd: '2027-01-25',
  dividends
});

const noLag = () => null;

describe('buildExDateGuide', () => {
  const today = new Date(2026, 11, 11);
  const guide = buildExDateGuide(
    today,
    snapshot([
      event('SCHD', '2026-12-09', '2026-12-14', 0.28),
      event('JEPI', '2026-12-01', '2026-12-03'),
      event('O', '2026-12-01'),
      event('JEPI', '2027-01-02', '2027-01-06'),
      event('SCHD', '2026-11-03'),
      event('SCHD', '2026-10-01'),
      event('NOT-A-PAGE', '2026-12-05')
    ]),
    noLag
  );
  const keys = (index: number) => guide.sections[index].rows.map((row) => row.key);

  it('이번 달 · 다음 달 이후 · 지난달로 나누고 날짜 → 티커 순', () => {
    expect(guide.sections.map((section) => section.key)).toEqual(['thisMonth', 'upcoming', 'lastMonth']);
    expect(keys(0)).toEqual(['JEPI-2026-12-01', 'O-2026-12-01', 'SCHD-2026-12-09']);
    expect(keys(1)).toEqual(['JEPI-2027-01-02']);
    expect(keys(2)).toEqual(['SCHD-2026-11-03']);
    expect(guide.thisMonthTickerCount).toBe(3);
  });

  it('행은 종목 페이지로 이어지고 공시 금액을 그대로 싣는다', () => {
    const schd = guide.sections[0].rows.find((row) => row.ticker === 'SCHD');
    expect(schd?.path).toMatch(/^\/ticker\//);
    expect(schd?.view.amountLabel).toBe('$0.28');
  });

  it('제목은 검색어 모양("12월 배당락일 2026")', () => {
    expect(EX_DATE_GUIDE_COPY.title(guide)).toMatch(/^12월 배당락일 2026/);
    expect(EX_DATE_GUIDE_COPY.sectionTitle('lastMonth', guide)).toContain('11월');
  });

  it('1월의 지난달은 전년 12월', () => {
    const january = buildExDateGuide(new Date(2027, 0, 5), snapshot([event('SCHD', '2026-12-09')]), noLag);
    expect(january.lastMonth).toEqual({ year: 2026, month: 12 });
    expect(january.sections[2].rows.map((row) => row.key)).toEqual(['SCHD-2026-12-09']);
    expect(january.thisMonthTickerCount).toBe(0);
    expect(EX_DATE_GUIDE_COPY.lede(january)).toContain('아직 공시된 것이 적습니다');
  });

  it('크롤러 본문에 구획 제목 · 종목 링크 · 금액 · FAQ 가 있다', () => {
    const doc = renderExDatesDocument(guide);
    expect(doc.path).toBe('/dividend/ex-dates');
    expect(doc.bodyHtml).toContain('<h1>2026년 12월 미국 배당주 배당락일</h1>');
    expect(doc.bodyHtml).toMatch(/<a href="\/ticker\/[^"]+">SCHD/);
    expect(doc.bodyHtml).toContain('$0.28');
    expect(doc.bodyHtml).toContain('다음 달 이후 발표된 배당');
    const ld = JSON.parse(doc.bodyHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '{}');
    expect(ld['@type']).toBe('FAQPage');
    expect(ld.mainEntity).toHaveLength(EX_DATE_GUIDE_COPY.faq.length);
    expect(doc.bodyHtml).toContain(`<h3>${EX_DATE_GUIDE_COPY.faq[0].question}</h3>`);
  });
});

describe('kstCalendarDate', () => {
  it('UTC 로 전날 밤이어도 한국 날짜를 준다 — 월초에 지난달로 남지 않는다', () => {
    const date = kstCalendarDate(new Date('2026-12-31T16:30:00Z'));
    expect([date.getFullYear(), date.getMonth() + 1, date.getDate()]).toEqual([2027, 1, 1]);
  });
});

describe('buildMonthlyPayGuide', () => {
  const today = new Date(2026, 11, 11);
  const guide = buildMonthlyPayGuide(
    today,
    snapshot([
      event('JEPI', '2026-11-02', '2026-11-04'),
      event('JEPI', '2026-12-01', '2026-12-03'),
      event('JEPQ', '2026-12-01', '2026-12-03'),
      event('JEPQ', '2027-01-02', '2027-01-06'),
      event('O', '2026-11-28', '2026-12-15'),
      event('SCHD', '2026-12-09', '2026-12-14')
    ]),
    noLag,
    ['JEPI', 'JEPQ', 'O']
  );

  it('월배당 종목만, 종목마다 한 줄 — 다가오는 배당 우선, 없으면 최근 배당', () => {
    expect(guide.sections.map((section) => section.key)).toEqual(['us', 'kr']);
    expect(guide.sections[0].rows.map((row) => row.key)).toEqual(['O-2026-11-28', 'JEPI-2026-12-01', 'JEPQ-2027-01-02']);
    expect(guide.tickerCount).toBe(3);
  });

  it('실제 데이터의 월배당 종목은 소개 페이지가 있는 것뿐이다', () => {
    const tickers = monthlyPayerTickers();
    expect(tickers).toContain('JEPI');
    expect(tickers).not.toContain('SCHD');
  });

  it('크롤러 본문 — 종목 수가 제목 설명에, 표와 FAQ 가 본문에', () => {
    const doc = renderMonthlyPayDocument(guide);
    expect(doc.path).toBe('/dividend/monthly');
    expect(doc.title).toMatch(/^월배당 ETF 지급일 2026/);
    expect(doc.description).toContain('3종목');
    expect(doc.bodyHtml).toContain(MONTHLY_PAY_GUIDE_COPY.faq[0].question);
    expect(doc.bodyHtml).not.toContain('SCHD');
  });
});

describe('국내 상장 월배당 ETF (2026-12-11)', () => {
  const guide = buildMonthlyPayGuide(
    new Date(2026, 11, 11),
    snapshot([event('JEPI', '2026-12-01', '2026-12-03', 0.4), event('458730.KS', '2026-11-27', null, 30)]),
    noLag,
    ['JEPI', '458730.KS']
  );

  it('상장지별 구획 — 국내 상장은 kr 구획, 금액은 원', () => {
    expect(guide.sections[0].rows.map((row) => row.ticker)).toEqual(['JEPI']);
    const kr = guide.sections[1].rows;
    expect(kr.map((row) => row.ticker)).toEqual(['458730.KS']);
    expect(kr[0]?.view.amountLabel).toBe('30원');
    expect(kr[0]?.path).toBe('/ticker/458730');
    expect(kr[0]?.view.payLabel).toBe('—');
  });

  it('크롤러 본문에 두 구획 제목이 모두 있다', () => {
    const html = renderMonthlyPayDocument(guide).bodyHtml;
    expect(html).toContain('<h2>미국 상장 월배당 종목</h2>');
    expect(html).toContain('<h2>국내 상장 월배당 ETF</h2>');
    expect(html).toContain('30원');
  });

  it('실제 데이터의 월배당 종목에 국내 상장 소개 페이지 종목이 들어 있다', () => {
    expect(monthlyPayerTickers()).toEqual(expect.arrayContaining(['458730.KS', '483290.KS', '161510.KS']));
  });
});
