import { DIVIDEND_SCHEDULE, type DividendScheduleEvent, type DividendScheduleSnapshot } from '@/shared/constants/dividendSchedule';
import { MARKET_DATA } from '@/shared/constants/marketData';
import { isKoreanListedTicker } from '@/shared/constants/tax';
import { formatListingDividendAmount } from '@/shared/lib/tickerPrice';

/**
 * 종목의 **발표된** 배당 — 다가오는 배당과 최근 배당(2026-12-11).
 *
 * "SCHD 배당락일" 검색은 실제 날짜와 금액을 묻는다. `buildTickerPaySchedule` 은 지급 **월** 추정만 안다
 * (SCHD 는 "2026년 12월"이 전부였다). 이 함수는 나스닥 배당 캘린더에서 모은 공시(`DIVIDEND_SCHEDULE`)를
 * 그대로 옮긴다 — 🔴 추정하지 않는다. 공시가 없는 종목은 null 이고, 화면은 기존 추정만 보인다.
 *
 * 화면(`TickerPaySchedule`)과 서버 HTML(`TickerHtml`)이 같은 함수 · 같은 문구를 쓴다.
 *
 * 지급일: 나스닥 공시에 있으면 그 날짜. Yahoo 에서 온 행(NYSE 상장 SCHD·JEPI 등)은 지급일이 없다 —
 * 시장 데이터에 **측정된** 배당락→지급 간격(`exToPayLagDays`)이 있을 때만 "쯤 (예상)"으로 더하고, 없으면 비운다.
 * 🔴 지급일을 모르는 채 배당락이 지났으면 "지급 완료"라고 하지 않는다 — "배당락 지남"이다.
 */

/** 배당락 전 · 지급 대기(배당락 지남, 지급 전) · 지급 완료 · 배당락 지남(지급일 모름). */
export type TickerDividendStatus = 'beforeEx' | 'beforePay' | 'paid' | 'exPassed';

export type TickerDividendEventView = {
  readonly exDate: string;
  /** `2026년 12월 10일 (목)` */
  readonly exLabel: string;
  /** 지급일 라벨. 공시에 없으면 `—`. */
  readonly payLabel: string;
  /** `$0.2649` */
  readonly amountLabel: string;
  readonly status: TickerDividendStatus;
  /** 배당락 전이거나 지급 전이다 — "다음 배당"에 쓴다. */
  readonly upcoming: boolean;
};

export type TickerDividendEvents = {
  readonly ticker: string;
  /** 다가오는 배당(배당락일 순). */
  readonly upcoming: readonly TickerDividendEventView[];
  /** 지난 배당(최근 것부터). */
  readonly recent: readonly TickerDividendEventView[];
  /** 표에 펼칠 줄 — 다가오는 것 다음에 최근 것. 화면과 서버 HTML 이 같은 순서로 쓴다. */
  readonly tableRows: readonly TickerDividendEventView[];
  /** 답 상자 머리의 "가장 가까운 배당" — 다가오는 것이 없으면 null. */
  readonly next: TickerDividendEventView | null;
  readonly generatedAt: string | null;
};

const WEEKDAY_KO = ['일', '월', '화', '수', '목', '금', '토'] as const;

/** `2026-12-10` → `2026년 12월 10일 (목)`. 모양이 다르면 그대로. */
export const formatDividendDate = (date: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return date;
  const [, year, month, day] = match;
  const weekday = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).getUTCDay();
  return `${Number(year)}년 ${Number(month)}월 ${Number(day)}일 (${WEEKDAY_KO[weekday]})`;
};

/**
 * 주당 금액 — 상장지 통화로(`shared/lib/tickerPrice`). 달러는 소수 둘째 자리는 늘 보이고 공시가 넷째 자리까지면
 * 그대로(`$0.27` · `$0.2649` · `$1.50`), 국내 상장은 원 단위(`57원`). `ticker` 를 빼면 미국 상장으로 본다.
 */
export const formatDividendAmount = (amount: number, ticker = ''): string => formatListingDividendAmount(ticker, amount);

/** 배당락일 + 간격 — 주말에 떨어지면 다음 월요일(지급은 영업일에 된다). 휴장일까지는 보지 않는다(어차피 "쯤"이다). */
const estimatePayDate = (exDate: string, lagDays: number): string => {
  const [year, month, day] = exDate.split('-').map(Number);
  const date = new Date(Date.UTC(year!, month! - 1, day! + lagDays));
  const weekday = date.getUTCDay();
  if (weekday === 6) date.setUTCDate(date.getUTCDate() + 2);
  if (weekday === 0) date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
};

/** 공시 한 줄 → 화면 한 줄. 종목 화면과 월별 배당락일 지면(`shared/lib/dividendDates`)이 같이 쓴다. */
export const toDividendEventView = (event: DividendScheduleEvent, todayKey: string, lagDays: number | null): TickerDividendEventView => {
  const estimatedPay = event.payDate === null && lagDays !== null ? estimatePayDate(event.exDate, lagDays) : null;
  const payDate = event.payDate ?? estimatedPay;
  const status: TickerDividendStatus =
    event.exDate >= todayKey ? 'beforeEx' : payDate === null ? 'exPassed' : payDate >= todayKey ? 'beforePay' : 'paid';
  return {
    exDate: event.exDate,
    exLabel: formatDividendDate(event.exDate),
    payLabel: event.payDate ? formatDividendDate(event.payDate) : estimatedPay ? `${formatDividendDate(estimatedPay)}쯤 (예상)` : '—',
    amountLabel: formatDividendAmount(event.amount, event.ticker),
    status,
    upcoming: status === 'beforeEx' || status === 'beforePay'
  };
};

const RECENT_ROWS = 3;

export const toDividendDateKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** 시장 데이터상 매달 배당하는 종목인가 — 종목 페이지가 월배당 지면으로 링크할지 정한다. */
export const isMonthlyPayer = (ticker: string): boolean => MARKET_DATA.entries[ticker]?.frequency === 'monthly';

/** 시장 데이터의 측정된 배당락→지급 간격(일). 없으면 null. */
export const measuredLagDays = (ticker: string): number | null => {
  const lag = MARKET_DATA.entries[ticker]?.exToPayLagDays;
  return typeof lag === 'number' && Number.isFinite(lag) && lag > 0 ? Math.round(lag) : null;
};

/** 종목 공시 → 다가오는 것 · 최근 것. 공시가 하나도 없으면 null. */
export const buildTickerDividendEvents = (
  ticker: string,
  today: Date = new Date(),
  snapshot: DividendScheduleSnapshot = DIVIDEND_SCHEDULE,
  lagDays: number | null = measuredLagDays(ticker)
): TickerDividendEvents | null => {
  const todayKey = toDividendDateKey(today);
  const views = snapshot.dividends
    .filter((event) => event.ticker === ticker)
    .sort((a, b) => a.exDate.localeCompare(b.exDate))
    .map((event) => toDividendEventView(event, todayKey, lagDays));
  if (views.length === 0) return null;
  const upcoming = views.filter((view) => view.upcoming);
  const recent = views
    .filter((view) => !view.upcoming)
    .reverse()
    .slice(0, RECENT_ROWS);
  return {
    ticker,
    upcoming,
    recent,
    tableRows: [...upcoming, ...recent],
    next: upcoming[0] ?? null,
    generatedAt: snapshot.generatedAt
  };
};

/** 화면·서버 공용 문구. */
export const TICKER_DIVIDEND_EVENTS_COPY = {
  /** 종목 페이지 → 이번 달 배당락일 지면(`/dividend/ex-dates`) 내부 링크 문구. */
  allExDatesLink: '이번 달 미국 배당주 배당락일 전체 보기',
  /** 월배당 종목일 때만 — `/dividend/monthly`. */
  monthlyPayLink: '월배당 ETF 지급일 모아 보기',
  nextLabel: (view: TickerDividendEventView) => (view.status === 'beforeEx' ? '다음 배당락일' : '지급을 기다리는 배당'),
  nextValue: (view: TickerDividendEventView) =>
    `배당락 ${view.exLabel}${view.payLabel === '—' ? '' : ` · 지급 ${view.payLabel}`} · 주당 ${view.amountLabel}`,
  tableCaption: (ticker: string) => `${ticker} 최근 배당 내역 (배당락일 · 지급일 · 주당 배당금)`,
  tableHead: ['배당락일', '지급일', '주당 배당금', '구분'] as const,
  statusLabel: (view: TickerDividendEventView) =>
    ({
      beforeEx: '배당락 전',
      beforePay: '지급 대기',
      paid: '지급 완료',
      exPassed: '배당락 지남'
    })[view.status],
  /**
   * 출처 고지. 🔴 국내 상장 종목(2026-12-11~)은 나스닥 캘린더에 없고 Yahoo 의 한국거래소 기록만 있다 — 날짜도 한국 날짜다.
   * 지급일 공시를 받지 못하므로 지급일 칸은 비어 있다(지어 채우지 않는다).
   */
  note: (generatedAt: string | null, ticker = '') =>
    (isKoreanListedTicker(ticker)
      ? '배당락일·주당 분배금은 Yahoo Finance에 반영된 한국거래소 분배 기록을 옮긴 한국 날짜입니다. 지급일은 공시를 받지 못해 비워 두었습니다. 정확한 지급일은 운용사 분배 공지에서 확인해 주세요.'
      : '배당락일·주당 배당금은 거래소 공시 자료(나스닥 배당 캘린더 · Yahoo Finance)를 옮긴 미국 날짜입니다. "예상" 지급일은 과거 배당락→지급 간격으로 계산했습니다.') +
    `${generatedAt ? ` ${generatedAt} 수집 —` : ''} 그 뒤 발표된 배당은 매주 갱신 때 더해집니다.`
} as const;

/**
 * 검색 결과 설명의 첫 문장 — 발표된 다음 배당, 없으면 최근 배당. 공시가 없으면 설명을 그대로 둔다.
 * 네이버 검색 결과는 설명 앞부분만 보이므로, "SCHD 배당락일"을 찾는 사람에게 날짜가 먼저 보이게 한다.
 */
export const withDividendDescription = (description: string, events: TickerDividendEvents | null): string => {
  if (!events) return description;
  const latest = events.next ?? events.recent[0];
  if (!latest) return description;
  const when = latest.status === 'beforeEx' ? '다음 배당락일' : '최근 배당락일';
  const pay = latest.payLabel === '—' || latest.status === 'paid' || latest.status === 'exPassed' ? '' : `, 지급일 ${latest.payLabel}`;
  return `${events.ticker} ${when} ${latest.exLabel}${pay}, 주당 ${latest.amountLabel}. ${description}`;
};
