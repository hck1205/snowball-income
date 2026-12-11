import { DIVIDEND_SCHEDULE, type DividendScheduleSnapshot } from '@/shared/constants/dividendSchedule';
import { MARKET_DATA } from '@/shared/constants/marketData';
import { measuredLagDays, toDividendDateKey } from '@/shared/lib/tickerPayDates';
import { byExDate, hasTickerPage, toExDateRows, type ExDateRow } from './dividendDates';

/**
 * 월배당 지급일 지면(2026-12-11) — "월배당 ETF 지급일", "JEPI 지급일" 검색의 답.
 *
 * 매달 배당을 주는 종목(시장 데이터 `frequency: 'monthly'`) 중 소개 페이지가 있는 것만, 종목마다 **가장 가까운
 * 배당 한 건**을 싣는다: 발표된 다음 배당이 있으면 그것, 없으면 가장 최근 배당.
 * 🔴 공시가 없는 종목은 줄을 만들지 않는다 — 날짜를 지어 채우지 않는다(종목 수에서도 뺀다).
 */

export type MonthlyPayGuide = {
  readonly year: number;
  readonly month: number;
  /** 종목당 한 줄, 배당락일 순. */
  readonly rows: readonly ExDateRow[];
  readonly generatedAt: string | null;
};

/** 월배당 + 소개 페이지 있는 종목. 시장 데이터가 지급 주기의 정본이다. */
export const monthlyPayerTickers = (): readonly string[] =>
  Object.entries(MARKET_DATA.entries)
    .filter(([ticker, entry]) => entry.frequency === 'monthly' && hasTickerPage(ticker))
    .map(([ticker]) => ticker)
    .sort();

export const buildMonthlyPayGuide = (
  today: Date = new Date(),
  snapshot: DividendScheduleSnapshot = DIVIDEND_SCHEDULE,
  lagOf: (ticker: string) => number | null = measuredLagDays,
  tickers: readonly string[] = monthlyPayerTickers()
): MonthlyPayGuide => {
  const wanted = new Set(tickers);
  const rows = toExDateRows(
    snapshot.dividends.filter((event) => wanted.has(event.ticker)),
    toDividendDateKey(today),
    lagOf
  ).sort(byExDate);

  const nearest = new Map<string, ExDateRow>();
  for (const row of rows) {
    const chosen = nearest.get(row.ticker);
    // 다가오는 것 중 가장 이른 것이 이긴다. 다가오는 것이 없으면(정렬 순서상) 가장 최근 것이 남는다.
    if (!chosen || (!chosen.view.upcoming && (row.view.upcoming || row.view.exDate > chosen.view.exDate))) {
      nearest.set(row.ticker, row);
    }
  }

  return {
    year: today.getFullYear(),
    month: today.getMonth() + 1,
    rows: [...nearest.values()].sort(byExDate),
    generatedAt: snapshot.generatedAt
  };
};

/** 화면·크롤러 공용 문구 — 정본 1곳. */
export const MONTHLY_PAY_GUIDE_COPY = {
  title: (guide: MonthlyPayGuide) => `월배당 ETF 지급일 ${guide.year} — 미국 월배당주·ETF 배당락일과 주당 배당금 (JEPI·JEPQ·O)`,
  heroTitle: '미국 월배당 ETF·배당주 지급일',
  description: (guide: MonthlyPayGuide) =>
    `JEPI·JEPQ·O처럼 매달 배당을 주는 미국 ETF·배당주 ${guide.rows.length}종목의 다음 배당락일, 지급일, 주당 배당금을 한 표로 모았습니다. 공시를 매주 갱신합니다.`,
  lede: (guide: MonthlyPayGuide) =>
    `매달 배당을 주는 ${guide.rows.length}종목의 가장 가까운 배당입니다. 다음 배당이 발표된 종목은 그 배당을, 아직이면 가장 최근 배당을 보여 드립니다.`,
  tableCaption: (guide: MonthlyPayGuide) => `${guide.year}년 ${guide.month}월 기준 미국 월배당 종목의 다음(또는 최근) 배당`,
  tableHead: ['배당락일', '종목', '주당 배당금', '지급일', '구분'] as const,
  empty: '아직 확인된 월배당 공시가 없습니다.',
  faqTitle: '월배당 자주 묻는 질문',
  faq: [
    {
      question: '월배당 ETF는 언제 사야 이번 달 배당을 받나요?',
      answer: '표의 배당락일 전 거래일 미국 정규장 마감 전까지 사야 합니다. 배당락일 당일이나 그 뒤에 사면 그달 배당은 받지 못하고 다음 달부터 받습니다.'
    },
    {
      question: '월배당 종목은 매달 같은 날 배당하나요?',
      answer: '대체로 비슷한 시기에 배당하지만 날짜는 달마다 조금씩 다르고, 주당 배당금도 달마다 바뀝니다. 특히 커버드콜 ETF(JEPI·JEPQ 등)는 옵션 수익에 따라 금액 차이가 큽니다.'
    },
    {
      question: '월배당이면 수익률이 더 높은가요?',
      answer: '아닙니다. 지급 주기는 받는 횟수일 뿐 1년 동안 받는 배당 총액과는 별개입니다. 배당을 자주 받으면 생활비로 쓰거나 재투자하기가 편해지는 정도의 차이입니다.'
    }
  ],
  note: (generatedAt: string | null) =>
    `월배당 여부는 최근 배당 이력에서 판정했습니다. 배당락일·주당 배당금은 나스닥 배당 캘린더와 Yahoo Finance의 공시를 옮긴 미국 날짜이고, "예상" 지급일은 과거 배당락→지급 간격으로 계산했습니다.${generatedAt ? ` ${generatedAt} 수집 — 매주 갱신합니다.` : ''} 투자 권유가 아닙니다.`
} as const;
