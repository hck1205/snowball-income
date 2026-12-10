import { describe, expect, it } from 'vitest';
import type { DividendScheduleSnapshot } from '@/shared/constants/dividendSchedule';
import {
  compactDividendEvents,
  mergeDividendSources,
  normalizeDividends,
  parseUsDate,
  yahooDividendEvents
} from '@/scripts/marketCalendar/normalize';
import { buildTickerDividendEvents, formatDividendAmount, formatDividendDate, withDividendDescription } from '@/shared/lib/tickerPayDates';

/**
 * 종목별 **발표된** 배당(2026-12-11) — "SCHD 배당락일" 검색의 답. 잠그는 것:
 * - 나스닥 배당 캘린더 행을 소개 페이지 종목만, 날짜·금액이 온전한 것만 옮긴다(지어 채우지 않는다).
 * - 종목마다 다가오는 것 전부 + 지난 것 최근 3건만 남긴다.
 * - 나스닥(나스닥 상장만, 지급일 있음)과 Yahoo(거래소 무관, 지급일 없음)를 합치고 같은 배당락일은 나스닥이 이긴다.
 * - 상태 넷: 배당락 전 · 지급 대기 · 지급 완료 · 배당락 지남(지급일 모름) — 모르는 지급을 "완료"라 하지 않는다.
 * - 지급일이 없으면 측정된 배당락→지급 간격이 있을 때만 "(예상)"으로 계산한다.
 * - 검색 설명 첫 문장은 가장 가까운 배당, 공시가 없으면 원래 설명 그대로.
 */
describe('나스닥 배당 캘린더 → 공시', () => {
  it('M/DD/YYYY 를 ISO 로, 없는 날짜·다른 모양은 null', () => {
    expect(parseUsDate('12/10/2026')).toBe('2026-12-10');
    expect(parseUsDate('1/07/2027')).toBe('2027-01-07');
    expect(parseUsDate('2/30/2027')).toBeNull();
    expect(parseUsDate('2026-12-10')).toBeNull();
    expect(parseUsDate(undefined)).toBeNull();
  });

  it('소개 페이지 종목만, 배당락일과 양수 금액이 있는 행만', () => {
    const tickers = new Set(['SCHD', 'JEPI']);
    const events = normalizeDividends(
      [
        {
          symbol: 'SCHD',
          dividend_Ex_Date: '12/10/2026',
          payment_Date: '12/15/2026',
          dividend_Rate: 0.2649,
          announcement_Date: '12/08/2026'
        },
        {
          symbol: 'jepi',
          dividend_Ex_Date: '12/01/2026',
          payment_Date: '',
          dividend_Rate: '0.41',
          announcement_Date: 'N/A'
        },
        {
          symbol: 'AUBN',
          dividend_Ex_Date: '12/10/2026',
          payment_Date: '12/28/2026',
          dividend_Rate: 0.27
        },
        { symbol: 'SCHD', dividend_Ex_Date: 'N/A', dividend_Rate: 0.3 },
        { symbol: 'JEPI', dividend_Ex_Date: '11/03/2026', dividend_Rate: 0 }
      ],
      tickers
    );
    expect(events).toEqual([
      {
        ticker: 'SCHD',
        exDate: '2026-12-10',
        payDate: '2026-12-15',
        amount: 0.2649,
        announcedDate: '2026-12-08'
      },
      {
        ticker: 'JEPI',
        exDate: '2026-12-01',
        payDate: null,
        amount: 0.41,
        announcedDate: null
      }
    ]);
  });

  it('Yahoo 이벤트는 창 안의 것만, 지급일 없이 — 같은 배당락일은 나스닥 행이 이긴다', () => {
    const yahoo = yahooDividendEvents(
      'SCHD',
      [
        { date: '2026-06-24', amount: 0.253 },
        { date: '2026-09-23', amount: 0.267 },
        { date: '2026-12-09', amount: 0.28 }
      ],
      '2026-09-01'
    );
    expect(yahoo).toEqual([
      {
        ticker: 'SCHD',
        exDate: '2026-09-23',
        payDate: null,
        amount: 0.267,
        announcedDate: null
      },
      {
        ticker: 'SCHD',
        exDate: '2026-12-09',
        payDate: null,
        amount: 0.28,
        announcedDate: null
      }
    ]);
    const nasdaq = [
      {
        ticker: 'SCHD',
        exDate: '2026-12-09',
        payDate: '2026-12-14',
        amount: 0.28,
        announcedDate: '2026-12-07'
      }
    ];
    expect(mergeDividendSources(nasdaq, yahoo).map((row) => `${row.exDate} ${row.payDate}`)).toEqual([
      '2026-12-09 2026-12-14',
      '2026-09-23 null'
    ]);
  });

  it('종목마다 다가오는 것 전부 + 지난 것 최근 3건, 같은 배당락일은 한 줄', () => {
    const event = (exDate: string, payDate: string) => ({
      ticker: 'JEPI',
      exDate,
      payDate,
      amount: 0.4,
      announcedDate: null
    });
    const compacted = compactDividendEvents(
      [
        event('2026-08-01', '2026-08-05'),
        event('2026-09-01', '2026-09-03'),
        event('2026-10-01', '2026-10-03'),
        event('2026-11-02', '2026-11-04'),
        event('2026-11-02', '2026-11-04'),
        event('2026-12-01', '2026-12-14'),
        {
          ticker: 'AAPL',
          exDate: '2026-11-10',
          payDate: '2026-11-13',
          amount: 0.26,
          announcedDate: null
        }
      ],
      '2026-12-11'
    );
    expect(compacted.map((row) => `${row.ticker} ${row.exDate}`)).toEqual([
      'AAPL 2026-11-10',
      'JEPI 2026-09-01',
      'JEPI 2026-10-01',
      'JEPI 2026-11-02',
      'JEPI 2026-12-01'
    ]);
  });
});

describe('종목 화면의 발표된 배당', () => {
  const snapshot: DividendScheduleSnapshot = {
    generatedAt: '2026-12-08',
    rangeStart: '2026-09-01',
    rangeEnd: '2027-01-22',
    dividends: [
      {
        ticker: 'SCHD',
        exDate: '2026-09-24',
        payDate: '2026-09-29',
        amount: 0.26,
        announcedDate: null
      },
      {
        ticker: 'SCHD',
        exDate: '2026-12-10',
        payDate: '2026-12-15',
        amount: 0.2649,
        announcedDate: '2026-12-08'
      },
      {
        ticker: 'JEPI',
        exDate: '2026-11-03',
        payDate: '2026-11-05',
        amount: 0.41,
        announcedDate: null
      },
      {
        ticker: 'KO',
        exDate: '2026-12-01',
        payDate: null,
        amount: 0.53,
        announcedDate: null
      },
      {
        ticker: 'AAPL',
        exDate: '2026-12-21',
        payDate: '2026-12-24',
        amount: 0.26,
        announcedDate: '2026-12-01'
      }
    ]
  };
  const today = new Date(2026, 11, 11);
  const noLag = null;

  it('날짜는 연·월·일·요일, 금액은 소수 둘째 자리 이상', () => {
    expect(formatDividendDate('2026-12-10')).toBe('2026년 12월 10일 (목)');
    expect(formatDividendAmount(0.27)).toBe('$0.27');
    expect(formatDividendAmount(0.2649)).toBe('$0.2649');
    expect(formatDividendAmount(1.5)).toBe('$1.50');
  });

  it('배당락 전 · 지급 대기 · 지급 완료', () => {
    expect(buildTickerDividendEvents('AAPL', today, snapshot, noLag)!.upcoming[0]!.status).toBe('beforeEx');
    const schd = buildTickerDividendEvents('SCHD', today, snapshot, noLag)!;
    expect(schd.upcoming.map((row) => [row.exDate, row.status])).toEqual([['2026-12-10', 'beforePay']]);
    expect(schd.recent.map((row) => [row.exDate, row.status])).toEqual([['2026-09-24', 'paid']]);
    const later = buildTickerDividendEvents('SCHD', new Date(2026, 11, 16), snapshot, noLag)!;
    expect(later.upcoming).toHaveLength(0);
    expect(later.recent.map((row) => row.exDate)).toEqual(['2026-12-10', '2026-09-24']);
  });

  it('🔴 지급일을 모르면 "지급 완료"가 아니라 "배당락 지남" — 측정된 간격이 있을 때만 예상 지급일', () => {
    const unknown = buildTickerDividendEvents('KO', today, snapshot, noLag)!;
    expect(unknown.recent[0]).toMatchObject({
      status: 'exPassed',
      payLabel: '—'
    });
    const estimated = buildTickerDividendEvents('KO', today, snapshot, 14)!;
    expect(estimated.upcoming[0]).toMatchObject({
      status: 'beforePay',
      payLabel: '2026년 12월 15일 (화)쯤 (예상)'
    });
    /* 12/1 + 5일 = 12/6(일) → 다음 월요일 12/7. */
    expect(buildTickerDividendEvents('KO', today, snapshot, 5)!.recent[0]!.payLabel).toBe('2026년 12월 7일 (월)쯤 (예상)');
  });

  it('공시가 없는 종목은 null — 화면은 기존 월 추정만 보인다', () => {
    expect(buildTickerDividendEvents('VOO', today, snapshot, noLag)).toBeNull();
  });

  it('검색 설명 첫 문장 — 배당락 전이면 "다음", 지났으면 "최근", 공시가 없으면 원래 설명', () => {
    const describe_ = (ticker: string, lag: number | null = noLag) =>
      withDividendDescription(`${ticker} 소개.`, buildTickerDividendEvents(ticker, today, snapshot, lag));
    expect(describe_('AAPL')).toBe('AAPL 다음 배당락일 2026년 12월 21일 (월), 지급일 2026년 12월 24일 (목), 주당 $0.26. AAPL 소개.');
    expect(describe_('SCHD')).toBe('SCHD 최근 배당락일 2026년 12월 10일 (목), 지급일 2026년 12월 15일 (화), 주당 $0.2649. SCHD 소개.');
    expect(describe_('JEPI')).toBe('JEPI 최근 배당락일 2026년 11월 3일 (화), 주당 $0.41. JEPI 소개.');
    expect(describe_('KO')).toBe('KO 최근 배당락일 2026년 12월 1일 (화), 주당 $0.53. KO 소개.');
    expect(withDividendDescription('소개.', null)).toBe('소개.');
  });
});
