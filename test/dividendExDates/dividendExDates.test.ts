import { describe, expect, it } from 'vitest';
import type { DividendScheduleSnapshot } from '@/shared/constants/dividendSchedule';
import { EX_DATE_GUIDE_COPY, buildExDateGuide } from '@/shared/lib/dividendExDates';
import { ROUTE_SHELLS } from '@/tools/seo/routeShells';
import { renderDividendExDatesShellBody } from '@/tools/seo/dividendExDatesShell';

/**
 * 이번 달 배당락일 지면(2026-12-11) — "12월 배당락일" 검색의 답. 잠그는 것:
 * - 소개 페이지가 있는 종목만, 이번 달 · 다음 달 이후 · 지난달로 나눠 배당락일 순(같은 날은 티커 순).
 * - 다다음 달 이전(지난달보다 오래된) 배당은 싣지 않는다.
 * - 1월이면 지난달은 전년 12월이다.
 * - 크롤러 본문은 종목 링크와 표를 그대로 굽는다.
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

  it('크롤러 본문에 구획 제목 · 종목 링크 · 금액이 있다', () => {
    const html = renderDividendExDatesShellBody(guide);
    expect(html).toContain('<h1>2026년 12월 미국 배당주 배당락일</h1>');
    expect(html).toMatch(/<a href="\/ticker\/[^"]+">SCHD/);
    expect(html).toContain('$0.28');
    expect(html).toContain('다음 달 이후 발표된 배당');
  });

  it('라우트 셸에 등록돼 있다', () => {
    const shell = ROUTE_SHELLS.find((entry) => entry.path === '/dividend/ex-dates');
    expect(shell?.title).toMatch(/월 배당락일 \d{4}/);
    expect(shell?.bodyHtml).toContain('app-shell-fallback');
  });
});
