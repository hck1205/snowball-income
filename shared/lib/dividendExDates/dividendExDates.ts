import { DIVIDEND_SCHEDULE, type DividendScheduleSnapshot } from '@/shared/constants/dividendSchedule';
import { PRESET_TICKER_KOREAN_NAME_BY_TICKER } from '@/shared/constants/presets';
import { TICKER_PAGE_INDEX, tickerPagePath } from '@/shared/constants/tickerPages';
import {
  TICKER_DIVIDEND_EVENTS_COPY,
  measuredLagDays,
  toDividendDateKey,
  toDividendEventView,
  type TickerDividendEventView
} from '@/shared/lib/tickerPayDates';

/**
 * 월별 **배당락일** 지면(2026-12-11) — "12월 배당락일", "미국 배당주 배당락일" 검색의 답.
 *
 * 종목 페이지의 "최근 배당 내역"과 같은 공시(`DIVIDEND_SCHEDULE`: 나스닥 배당 캘린더 + Yahoo)를 날짜순으로 모은다.
 * 🔴 추정 날짜를 섞지 않는다 — 실린 배당락일·금액은 전부 공시된 것이다(지급일만 "(예상)"일 수 있다).
 * 화면(`pages/DividendExDates`)과 크롤러 본문(`tools/seo`)이 같은 함수를 쓴다.
 *
 * 구획 셋: 이번 달 · 다음 달 이후 발표된 배당 · 지난달. 월초에는 이번 달이 비어 보일 수 있어 지난달을 함께 둔다
 * (Yahoo 는 배당락이 지나야 보이고, 미리 발표된 것은 나스닥 상장 종목뿐이다).
 */

export type ExDateRow = {
  readonly key: string;
  readonly ticker: string;
  readonly koreanName: string | null;
  readonly path: string;
  readonly view: TickerDividendEventView;
  readonly statusLabel: string;
};

export type ExDateSectionKey = 'thisMonth' | 'upcoming' | 'lastMonth';

export type ExDateSection = {
  readonly key: ExDateSectionKey;
  readonly rows: readonly ExDateRow[];
};

export type ExDateGuide = {
  readonly year: number;
  /** 1~12 */
  readonly month: number;
  readonly lastMonth: { readonly year: number; readonly month: number };
  readonly sections: readonly ExDateSection[];
  /** 이번 달 배당락일이 있는 종목 수. */
  readonly thisMonthTickerCount: number;
  readonly generatedAt: string | null;
};

const monthKey = (year: number, month: number): string => `${year}-${String(month).padStart(2, '0')}`;

const KOREAN_NAMES = PRESET_TICKER_KOREAN_NAME_BY_TICKER as Readonly<Record<string, string | undefined>>;
const PAGE_BY_TICKER = new Map<string, string>(TICKER_PAGE_INDEX.map((entry) => [entry.symbol, entry.slug]));

export const buildExDateGuide = (
  today: Date = new Date(),
  snapshot: DividendScheduleSnapshot = DIVIDEND_SCHEDULE,
  lagOf: (ticker: string) => number | null = measuredLagDays
): ExDateGuide => {
  const todayKey = toDividendDateKey(today);
  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const last = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const thisKey = monthKey(year, month);
  const lastKey = monthKey(last.year, last.month);

  const rows: ExDateRow[] = snapshot.dividends.flatMap((event) => {
    const slug = PAGE_BY_TICKER.get(event.ticker);
    if (!slug) return [];
    const view = toDividendEventView(event, todayKey, lagOf(event.ticker));
    return [
      {
        key: `${event.ticker}-${event.exDate}`,
        ticker: event.ticker,
        koreanName: KOREAN_NAMES[event.ticker] ?? null,
        path: tickerPagePath(slug),
        view,
        statusLabel: TICKER_DIVIDEND_EVENTS_COPY.statusLabel(view)
      }
    ];
  });
  const byDate = (a: ExDateRow, b: ExDateRow) => a.view.exDate.localeCompare(b.view.exDate) || a.ticker.localeCompare(b.ticker);
  const inMonth = (key: string) => (row: ExDateRow) => row.view.exDate.slice(0, 7) === key;

  const thisMonth = rows.filter(inMonth(thisKey)).sort(byDate);
  return {
    year,
    month,
    lastMonth: last,
    sections: [
      { key: 'thisMonth', rows: thisMonth },
      { key: 'upcoming', rows: rows.filter((row) => row.view.exDate.slice(0, 7) > thisKey).sort(byDate) },
      { key: 'lastMonth', rows: rows.filter(inMonth(lastKey)).sort(byDate) }
    ],
    thisMonthTickerCount: new Set(thisMonth.map((row) => row.ticker)).size,
    generatedAt: snapshot.generatedAt
  };
};

/** 화면·크롤러 공용 문구 — 정본 1곳. 제목은 검색어 모양 그대로("12월 배당락일"). */
export const EX_DATE_GUIDE_COPY = {
  title: (guide: ExDateGuide) => `${guide.month}월 배당락일 ${guide.year} — 미국 배당주·ETF 배당락일과 주당 배당금 (SCHD·JEPI 포함)`,
  heroTitle: (guide: ExDateGuide) => `${guide.year}년 ${guide.month}월 미국 배당주 배당락일`,
  description: (guide: ExDateGuide) =>
    `${guide.year}년 ${guide.month}월 미국 배당주·배당 ETF의 배당락일과 주당 배당금을 날짜순으로 모았습니다. 소개 페이지가 있는 ${TICKER_PAGE_INDEX.length}종목의 공시를 매주 갱신하며, 지급일과 지난달 배당도 함께 보여 드립니다.`,
  lede: (guide: ExDateGuide) =>
    guide.thisMonthTickerCount > 0
      ? `${guide.month}월에 배당락일이 확인된 종목은 ${guide.thisMonthTickerCount}개입니다. 배당을 받으려면 배당락일 전 거래일까지 보유하고 있어야 합니다.`
      : `${guide.month}월 배당락일은 아직 공시된 것이 적습니다. 아래 지난달 배당과 발표된 다음 배당을 참고해 주세요. 배당을 받으려면 배당락일 전 거래일까지 보유하고 있어야 합니다.`,
  sectionTitle: (key: ExDateSectionKey, guide: ExDateGuide) =>
    key === 'thisMonth'
      ? `${guide.month}월 배당락일`
      : key === 'upcoming'
        ? '다음 달 이후 발표된 배당'
        : `지난달(${guide.lastMonth.month}월) 배당락일`,
  empty: (key: ExDateSectionKey) =>
    key === 'upcoming' ? '아직 발표된 배당이 없습니다. 공시는 보통 배당락 1~4주 전에 나옵니다.' : '이 기간에 확인된 배당락일이 없습니다.',
  tableHead: ['배당락일', '종목', '주당 배당금', '지급일', '구분'] as const,
  tickerLabel: (row: ExDateRow) => (row.koreanName ? `${row.ticker} · ${row.koreanName}` : row.ticker),
  note: (generatedAt: string | null) =>
    `배당락일·주당 배당금은 나스닥 배당 캘린더와 Yahoo Finance의 공시를 옮긴 미국 날짜입니다. "예상" 지급일은 과거 배당락→지급 간격으로 계산했습니다.${generatedAt ? ` ${generatedAt} 수집 — 매주 갱신합니다.` : ''} 투자 권유가 아닙니다.`
} as const;
