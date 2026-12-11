import { DIVIDEND_SCHEDULE, type DividendScheduleEvent, type DividendScheduleSnapshot } from '@/shared/constants/dividendSchedule';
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
 * 화면(`pages/DividendDates`)과 크롤러 HTML(`server/handlers/DividendDatesHtml`, 요청 시점)이 같은 함수를 쓴다.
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

/** 소개 페이지가 있는 종목인가 — 지면에는 링크가 이어지는 종목만 싣는다. */
export const hasTickerPage = (ticker: string): boolean => PAGE_BY_TICKER.has(ticker);

/**
 * 공시 → 표 한 줄. 소개 페이지가 없는 종목은 버린다(링크가 끊긴 줄을 싣지 않는다).
 * 배당락일 지면과 월배당 지면이 같은 줄 모양을 쓴다.
 */
export const toExDateRows = (
  events: readonly DividendScheduleEvent[],
  todayKey: string,
  lagOf: (ticker: string) => number | null
): ExDateRow[] =>
  events.flatMap((event) => {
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

/** 배당락일 → 티커 순. */
export const byExDate = (a: ExDateRow, b: ExDateRow): number =>
  a.view.exDate.localeCompare(b.view.exDate) || a.ticker.localeCompare(b.ticker);

/**
 * **한국 시각의 오늘**을 그 날짜의 자정 Date 로(실행 환경 시간대와 무관하게).
 *
 * 🔴 서버(Vercel)는 UTC 라 `new Date()` 를 그대로 쓰면 한국 아침 9시 전까지 하루(월초엔 한 달) 늦는다.
 *   지면의 "이번 달"은 한국 독자의 달이다.
 */
export const kstCalendarDate = (now: Date = new Date()): Date => {
  const shifted = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return new Date(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
};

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

  const rows = toExDateRows(snapshot.dividends, todayKey, lagOf);
  const inMonth = (key: string) => (row: ExDateRow) => row.view.exDate.slice(0, 7) === key;

  const thisMonth = rows.filter(inMonth(thisKey)).sort(byExDate);
  return {
    year,
    month,
    lastMonth: last,
    sections: [
      { key: 'thisMonth', rows: thisMonth },
      { key: 'upcoming', rows: rows.filter((row) => row.view.exDate.slice(0, 7) > thisKey).sort(byExDate) },
      { key: 'lastMonth', rows: rows.filter(inMonth(lastKey)).sort(byExDate) }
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
  faqTitle: '배당락일 자주 묻는 질문',
  faq: [
    {
      question: '배당락일이란 무엇인가요?',
      answer: '배당락일은 그날부터 주식을 사도 이번 배당을 받을 수 없는 날입니다. 배당을 받으려면 배당락일 전 거래일 장 마감까지 주식을 보유하고 있어야 합니다.'
    },
    {
      question: '배당기준일과 배당락일은 어떻게 다른가요?',
      answer: '배당기준일은 주주명부에 이름이 올라 있어야 하는 날이고, 배당락일은 배당 자격이 없는 매수가 시작되는 날입니다. 미국은 2024년 5월부터 결제 주기가 T+1로 바뀌어 대부분 두 날짜가 같습니다.'
    },
    {
      question: '한국에서 사면 언제까지 사야 배당을 받나요?',
      answer: '미국 날짜로 배당락일 전 거래일의 정규장 마감 전까지 체결돼야 합니다. 한국 시간으로는 그 거래일 밤에 열리는 미국 정규장이 마지막 기회입니다.'
    },
    {
      question: '배당락일에 주가가 떨어지나요?',
      answer: '이론적으로는 배당금만큼 시작 가격이 낮아질 수 있습니다. 실제 주가는 그날 시장 상황에 따라 달라지므로 배당락일만 보고 사고팔 이유는 크지 않습니다.'
    },
    {
      question: '배당금은 언제 계좌에 들어오나요?',
      answer: '지급일(미국 날짜)에 지급되며, 미국 배당은 15%가 원천징수된 뒤 달러로 들어옵니다. 국내 증권사 계좌에 보이는 시점은 증권사마다 지급일 당일에서 며칠 뒤까지 다릅니다.'
    }
  ],
  note: (generatedAt: string | null) =>
    `배당락일·주당 배당금은 나스닥 배당 캘린더와 Yahoo Finance의 공시를 옮긴 미국 날짜입니다. "예상" 지급일은 과거 배당락→지급 간격으로 계산했습니다.${generatedAt ? ` ${generatedAt} 수집 — 매주 갱신합니다.` : ''} 투자 권유가 아닙니다.`
} as const;
