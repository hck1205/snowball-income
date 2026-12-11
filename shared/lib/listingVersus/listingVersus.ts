import { TICKER_CONTENT_REGISTRY, resolveTickerEngineFacts } from '@/shared/constants/tickers';
import type { PresetTickerKey } from '@/shared/constants/presets';
import { MARKET_DATA_AS_OF } from '@/shared/constants/marketData';
import { tickerVersusPath } from '@/shared/constants/routes';
import {
  CAPITAL_GAINS_ANNUAL_DEDUCTION,
  FINANCIAL_INCOME_TAX_THRESHOLD,
  KOREAN_DIVIDEND_TAX_RATE,
  OVERSEAS_CAPITAL_GAINS_TAX_RATE,
  US_LISTED_DIVIDEND_TAX_RATE
} from '@/shared/constants/tax';

/**
 * 미국 상장 vs 국내 상장 비교 지면(`/ticker/compare/<us>-vs-<kr>`, 2026-12-11).
 *
 * ## 왜 있나
 * 네이버에서 가장 흔한 미국 배당 질문 하나가 "SCHD 를 직접 살까, 국내 상장 TIGER 를 살까"다. 종목 페이지는
 * 한 종목만 말하고, 쿼리 비교 화면(`/ticker/compare?t=`)은 주소가 검색어 모양이 아니다. 쌍마다 고정 주소를 둔다.
 *
 * ## 🔴 숫자를 여기 적지 않는다
 * 표의 값은 전부 **이미 검증된 출처**에서 읽는다 — 상장 연도·총보수·기초지수는 종목 콘텐츠의 `reference`
 * (확인일이 `asOfNote` 에 있다), 분배율·현재가·주기는 프리셋(+시장 데이터), 세율은 `shared/constants/tax`.
 * 없는 값은 `자료 없음` 으로 둔다(JEPI 는 액티브라 `trackedIndex` 가 없다 — 지어내지 않는다).
 * 서술(`PAIRS`)에도 바뀌는 숫자를 쓰지 않는다. 세율만 상수에서 끼워 넣는다.
 *
 * ## 🔴 "어느 쪽이 낫다"고 말하지 않는다
 * 쌍마다 "이런 사람에게 맞다"를 **양쪽 다** 쓴다. 세금이 유리한 쪽은 금액·계좌·매도 시점에 따라 갈리므로
 * 결론 대신 갈리는 조건을 적는다(`shared/lib` 의 다른 비교 모델과 같은 원칙, `pages/Ticker/utils/tickerCompare.ts`).
 */

export const VERSUS_UNKNOWN_TEXT = '자료 없음';

type Faq = { readonly question: string; readonly answer: string };

type VersusPairContent = {
  readonly slug: string;
  readonly us: PresetTickerKey;
  readonly kr: PresetTickerKey;
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly heroTitle: string;
  readonly lede: string;
  /** 두 상품이 무엇을 공유하고 어디서 갈리는가. */
  readonly sameHeading: string;
  readonly same: readonly string[];
  /** 이런 사람에게 맞다 — 양쪽 모두. */
  readonly chooseHeading: string;
  readonly choose: readonly string[];
  readonly faq: readonly Faq[];
};

const won = (value: number): string => `${(value / 10_000).toLocaleString('ko-KR')}만 원`;

/** 두 쌍 모두에 들어가는 세금·계좌 문단. 세율은 상수에서 — 세법이 바뀌면 상수 하나만 고친다. */
const TAX_PARAGRAPHS: readonly string[] = [
  `배당만 보면 차이가 작습니다. 미국 상장 ETF의 배당에는 미국 세금 ${US_LISTED_DIVIDEND_TAX_RATE}%가 원천징수되고, 국내 상장 ETF의 분배금에는 배당소득세 ${KOREAN_DIVIDEND_TAX_RATE}%가 붙습니다.`,
  `차이는 팔 때 납니다. 미국 상장 ETF의 매매차익은 해외주식 양도소득세 대상이라 연 ${won(CAPITAL_GAINS_ANNUAL_DEDUCTION)}을 공제한 뒤 ${OVERSEAS_CAPITAL_GAINS_TAX_RATE}%를 내고, 금융소득에는 합산되지 않습니다. 국내 상장 해외 ETF의 매매차익은 배당소득으로 보아 ${KOREAN_DIVIDEND_TAX_RATE}%가 붙고(과표기준가 기준), 분배금과 함께 금융소득(연 ${won(FINANCIAL_INCOME_TAX_THRESHOLD)} 종합과세 기준)에 합산됩니다.`,
  '계좌가 이 계산을 바꿉니다. 연금저축·IRP·ISA에는 국내 상장 상품만 담을 수 있고, 이 계좌들은 세금을 늦추거나 줄여 주는 대신 인출 조건이 있습니다. 계좌별 세제는 자주 바뀌므로 가입한 증권사 안내를 확인해 주세요.'
];

const PAIRS: readonly VersusPairContent[] = [
  {
    slug: 'schd-vs-458730',
    us: 'SCHD',
    kr: '458730.KS',
    metaTitle: 'SCHD vs TIGER 미국배당다우존스(458730) — 직접 투자와 국내 상장, 무엇이 다른가',
    metaDescription:
      'SCHD와 TIGER 미국배당다우존스(458730)를 기초지수·총보수·분배 주기·세금·연금저축/ISA 계좌로 나란히 비교했습니다. 같은 지수를 달러로 살지 원화로 살지 정하기 전에 확인해 보세요.',
    heroTitle: 'SCHD vs TIGER 미국배당다우존스',
    lede: '두 상품은 같은 계열의 미국 배당 100 지수를 따릅니다. 고르는 기준은 담긴 기업이 아니라 사는 방식, 곧 통화·분배 주기·세금·계좌입니다.',
    sameHeading: '같은 지수, 다른 포장',
    same: [
      '두 상품이 담는 기업은 거의 같습니다. 10년 이상 배당을 이어 온 미국 기업 가운데 재무 건전성과 배당 지표가 좋은 100개 안팎을 고르는 Dow Jones U.S. Dividend 100 계열 지수를 따르기 때문입니다.',
      '차이는 포장에서 납니다. SCHD는 미국에 상장돼 달러로 사고팔며 분기마다 배당합니다. TIGER 미국배당다우존스는 한국거래소에 상장돼 원화로 사고팔며 매달 분배합니다. 미국 기업의 배당은 분기에 몰려 들어오므로, 매달 나눠 주는 쪽은 달마다 금액이 고르지 않을 수 있습니다.',
      '원화로 사더라도 기초자산은 미국 주식입니다. 원·달러 환율이 수익률에 들어오는 것은 두 상품이 같습니다.'
    ],
    chooseHeading: '누구에게 어느 쪽이 맞나',
    choose: [
      'SCHD가 맞는 사람: 이미 해외주식 계좌로 달러 자산을 모으고 있고, 나중에 팔 때 생기는 차익을 연간 공제가 있는 양도소득세로 처리하고 싶은 사람입니다. 금융소득이 종합과세 기준에 가까운 사람에게도 매매차익이 금융소득에 들어가지 않는 점이 중요합니다.',
      'TIGER 미국배당다우존스가 맞는 사람: 연금저축·IRP·ISA 계좌에서 배당성장 투자를 하고 싶은 사람, 환전 없이 원화로 사고팔고 싶은 사람, 분배금을 분기보다 자주 받고 싶은 사람입니다.',
      '같은 지수를 더 큰 월 분배금으로 받고 싶다면 콜옵션 매도를 더한 KODEX 미국배당다우존스타겟커버드콜(483290)도 있습니다. 그 대신 주가가 크게 오르는 구간의 상승분 일부를 내줍니다.'
    ],
    faq: [
      {
        question: 'SCHD와 TIGER 미국배당다우존스는 같은 상품인가요?',
        answer:
          '같은 계열의 지수를 따르지만 다른 상품입니다. 상장 시장과 거래 통화, 분배 주기, 세금, 담을 수 있는 계좌가 다릅니다. 담긴 기업이 거의 같아 장기 성과의 큰 줄기는 비슷하게 움직입니다.'
      },
      {
        question: 'SCHD와 TIGER 미국배당다우존스, 세금은 어느 쪽이 유리한가요?',
        answer: `금액과 계좌, 파는 시점에 따라 갈립니다. 배당만 보면 미국 원천징수 ${US_LISTED_DIVIDEND_TAX_RATE}%와 배당소득세 ${KOREAN_DIVIDEND_TAX_RATE}%로 비슷합니다. 팔 때는 SCHD가 연 ${won(CAPITAL_GAINS_ANNUAL_DEDUCTION)} 공제 뒤 양도소득세 ${OVERSEAS_CAPITAL_GAINS_TAX_RATE}%, TIGER 미국배당다우존스가 매매차익에 ${KOREAN_DIVIDEND_TAX_RATE}%입니다. 연금저축·IRP·ISA에 담으면 국내 상장 쪽의 과세가 늦춰지거나 줄어듭니다.`
      },
      {
        question: '연금저축이나 ISA 계좌에서 SCHD를 살 수 있나요?',
        answer:
          '살 수 없습니다. 연금저축·IRP·ISA에는 국내 상장 상품만 담을 수 있어서, 같은 지수에 투자하려면 TIGER 미국배당다우존스 같은 국내 상장 ETF를 씁니다.'
      },
      {
        question: '매달 받는 TIGER 미국배당다우존스가 1년에 더 많이 받나요?',
        answer:
          '분배 주기가 1년 총액을 정하지는 않습니다. 1년에 받는 금액은 분배율과 투자 금액이 정하고, 매달 받으면 현금이 고르게 나뉘어 들어올 뿐입니다. 두 상품의 실제 분배율은 위 표에서 확인할 수 있습니다.'
      },
      {
        question: '환율 영향은 어느 쪽이 적나요?',
        answer:
          '두 상품 모두 기초자산이 미국 주식이라 원·달러 환율의 영향을 받습니다. 원화로 사고판다고 해서 환율 변동이 사라지지는 않습니다.'
      }
    ]
  },
  {
    slug: 'jepi-vs-441640',
    us: 'JEPI',
    kr: '441640.KS',
    metaTitle: 'JEPI vs KODEX 미국배당커버드콜액티브(441640) — 미국 상장과 국내 상장 월배당 커버드콜 비교',
    metaDescription:
      'JEPI와 KODEX 미국배당커버드콜액티브(441640)를 운용 방식·총보수·분배율·세금·연금저축/ISA 계좌로 나란히 비교했습니다. 월배당 커버드콜을 달러로 살지 원화로 살지 정하기 전에 확인해 보세요.',
    heroTitle: 'JEPI vs KODEX 미국배당커버드콜액티브',
    lede: '두 상품은 모두 미국 주식을 담고 옵션을 팔아 매달 분배하는 액티브 ETF입니다. 다만 같은 지수를 따르는 SCHD와 TIGER 쌍과 달리, 담는 종목과 옵션을 파는 방식이 서로 다릅니다.',
    sameHeading: '같은 목표, 다른 구조',
    same: [
      '두 상품 모두 성과를 S&P 500과 견주는 액티브 ETF이고, 콜옵션을 팔아 받은 프리미엄을 배당과 합쳐 매달 분배합니다. 그 대가로 주가가 크게 오르는 구간에서는 상승분의 일부를 내주는 구조도 같습니다.',
      '구조는 다릅니다. JEPI는 S&P 500 가운데 변동성이 낮은 종목으로 포트폴리오를 짜고, 주가지수연계증권(ELN)을 통해 지수 콜옵션을 팝니다. KODEX 미국배당커버드콜액티브는 미국 배당주 30여 종목을 담고, 그 가운데 일부 개별 종목에 대해 콜옵션을 팝니다. 담는 종목이 달라서 두 상품의 성과는 SCHD·TIGER 쌍보다 크게 벌어질 수 있습니다.',
      '원화로 사더라도 기초자산은 미국 주식입니다. 원·달러 환율이 수익률에 들어오는 것은 두 상품이 같습니다.'
    ],
    chooseHeading: '누구에게 어느 쪽이 맞나',
    choose: [
      'JEPI가 맞는 사람: 이미 해외주식 계좌로 달러 자산을 모으고 있고, 운용 기간이 더 긴 월배당 커버드콜을 원하는 사람입니다. 매매차익이 금융소득에 합산되지 않는 점도 금융소득이 많은 사람에게는 중요합니다.',
      'KODEX 미국배당커버드콜액티브가 맞는 사람: 연금저축·IRP·ISA 계좌에서 월배당 커버드콜을 담고 싶은 사람, 환전 없이 원화로 사고팔고 싶은 사람입니다. 액티브 상품이라 운용역의 판단에 따라 결과가 달라진다는 점은 받아들여야 합니다.',
      '규칙대로 움직이는 지수형 커버드콜을 원하면 KODEX 미국배당다우존스타겟커버드콜(483290), 미국 상장 나스닥 커버드콜은 JEPQ와 견주어 보세요.'
    ],
    faq: [
      {
        question: 'KODEX 미국배당커버드콜액티브는 국내판 JEPI인가요?',
        answer:
          '목표는 비슷하지만 같은 상품이 아닙니다. 둘 다 미국 주식에 콜옵션 매도를 더해 매달 분배하는 액티브 ETF이지만, JEPI는 저변동성 S&P 500 종목에 ELN으로 지수 옵션을 팔고, KODEX 미국배당커버드콜액티브는 미국 배당주 30여 종목에 개별 종목 옵션을 팝니다.'
      },
      {
        question: 'JEPI와 KODEX 미국배당커버드콜액티브, 세금은 어떻게 다른가요?',
        answer: `분배금에는 JEPI가 미국 원천징수 ${US_LISTED_DIVIDEND_TAX_RATE}%, KODEX 미국배당커버드콜액티브가 배당소득세 ${KOREAN_DIVIDEND_TAX_RATE}%입니다. 팔 때는 JEPI가 연 ${won(CAPITAL_GAINS_ANNUAL_DEDUCTION)} 공제 뒤 양도소득세 ${OVERSEAS_CAPITAL_GAINS_TAX_RATE}%, 국내 상장 쪽이 매매차익에 ${KOREAN_DIVIDEND_TAX_RATE}%입니다. 연금저축·IRP·ISA에 담으면 국내 상장 쪽의 과세가 늦춰지거나 줄어듭니다.`
      },
      {
        question: '연금저축 계좌에서 JEPI를 살 수 있나요?',
        answer:
          '살 수 없습니다. 연금저축·IRP·ISA에는 국내 상장 상품만 담을 수 있어서, 월배당 커버드콜을 연금 계좌에 담으려면 KODEX 미국배당커버드콜액티브 같은 국내 상장 ETF를 씁니다.'
      },
      {
        question: '분배율이 높은 쪽을 고르면 되나요?',
        answer:
          '분배율만으로는 고르기 어렵습니다. 커버드콜은 옵션 프리미엄으로 분배율을 높이는 대신 주가 상승분 일부를 내주므로, 분배율이 높아도 원금이 덜 자라거나 줄어들 수 있습니다. 분배금과 주가를 합친 총수익으로 보는 편이 정확합니다.'
      },
      {
        question: '두 상품 모두 매달 분배하나요?',
        answer: '네, 두 상품 모두 매월 분배합니다. 달마다 옵션 프리미엄과 운용 결과에 따라 분배금 크기가 달라집니다.'
      }
    ]
  }
];

export type VersusColumn = {
  readonly ticker: PresetTickerKey;
  readonly name: string;
  /** 그 종목 소개 페이지. 콘텐츠가 없으면 `null`. */
  readonly href: string | null;
};

export type VersusRow = {
  readonly label: string;
  readonly us: string;
  readonly kr: string;
};

export type VersusPage = {
  readonly slug: string;
  readonly path: string;
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly heroTitle: string;
  readonly lede: string;
  readonly columns: readonly [VersusColumn, VersusColumn];
  readonly tableCaption: string;
  readonly rows: readonly VersusRow[];
  readonly sameHeading: string;
  readonly same: readonly string[];
  readonly taxHeading: string;
  readonly tax: readonly string[];
  readonly chooseHeading: string;
  readonly choose: readonly string[];
  readonly faqTitle: string;
  readonly faq: readonly Faq[];
  readonly note: string;
  /** 다른 비교 쌍(현재 쌍 제외). */
  readonly others: readonly { readonly href: string; readonly label: string }[];
};

const contentOf = (ticker: PresetTickerKey) => TICKER_CONTENT_REGISTRY[ticker as keyof typeof TICKER_CONTENT_REGISTRY];

const column = (ticker: PresetTickerKey): VersusColumn => {
  const content = contentOf(ticker);
  return { ticker, name: resolveTickerEngineFacts(ticker).koreanName, href: content ? `/ticker/${content.slug}` : null };
};

const listingOf = (side: 'us' | 'kr'): string => (side === 'us' ? '미국 · 달러로 거래' : '한국거래소 · 원화로 거래');

const buildRows = (us: PresetTickerKey, kr: PresetTickerKey): VersusRow[] => {
  const [usRef, krRef] = [contentOf(us)?.reference, contentOf(kr)?.reference];
  const [usFacts, krFacts] = [resolveTickerEngineFacts(us), resolveTickerEngineFacts(kr)];
  const or = (value: string | undefined): string => value ?? VERSUS_UNKNOWN_TEXT;
  const year = (value: number | undefined) => (value === undefined ? undefined : `${value}년`);
  const fee = (value: number | undefined) => (value === undefined ? undefined : `연 ${value}%`);
  return [
    { label: '상장 시장·통화', us: listingOf('us'), kr: listingOf('kr') },
    { label: '기초지수', us: or(usRef?.trackedIndex), kr: or(krRef?.trackedIndex) },
    { label: '상장 연도', us: or(year(usRef?.inceptionYear)), kr: or(year(krRef?.inceptionYear)) },
    { label: '총보수', us: or(fee(usRef?.expenseRatioPercent)), kr: or(fee(krRef?.expenseRatioPercent)) },
    { label: '분배 주기', us: usFacts.frequencyLabel, kr: krFacts.frequencyLabel },
    { label: '분배율(세전)', us: usFacts.dividendYieldDisplay, kr: krFacts.dividendYieldDisplay },
    { label: '현재가', us: usFacts.initialPriceDisplay, kr: krFacts.initialPriceDisplay },
    { label: '배당·분배금 세금', us: `미국 원천징수 ${US_LISTED_DIVIDEND_TAX_RATE}%`, kr: `배당소득세 ${KOREAN_DIVIDEND_TAX_RATE}%` },
    {
      label: '팔 때 차익 세금',
      us: `양도소득세 ${OVERSEAS_CAPITAL_GAINS_TAX_RATE}% (연 ${won(CAPITAL_GAINS_ANNUAL_DEDUCTION)} 공제)`,
      kr: `배당소득세 ${KOREAN_DIVIDEND_TAX_RATE}% (과표기준가 기준)`
    },
    { label: '금융소득 합산', us: '배당만 합산', kr: '분배금·매매차익 합산' },
    { label: '연금저축·IRP·ISA', us: '담을 수 없음', kr: '담을 수 있음' }
  ];
};

const versusLabel = (pair: VersusPairContent): string => `${pair.heroTitle} 비교`;

const toPage = (pair: VersusPairContent): VersusPage => ({
  slug: pair.slug,
  path: tickerVersusPath(pair.slug),
  metaTitle: pair.metaTitle,
  metaDescription: pair.metaDescription,
  heroTitle: pair.heroTitle,
  lede: pair.lede,
  columns: [column(pair.us), column(pair.kr)],
  tableCaption: `${pair.heroTitle} 한눈에 비교`,
  rows: buildRows(pair.us, pair.kr),
  sameHeading: pair.sameHeading,
  same: pair.same,
  taxHeading: '세금과 계좌, 가장 크게 갈리는 곳',
  tax: TAX_PARAGRAPHS,
  chooseHeading: pair.chooseHeading,
  choose: pair.choose,
  faqTitle: '자주 묻는 질문',
  faq: pair.faq,
  note:
    `분배율·현재가는 시뮬레이터 계산 프리셋 기준${MARKET_DATA_AS_OF ? `(${MARKET_DATA_AS_OF} 시장 데이터)` : ''}이고, 총보수·상장 연도·기초지수는 각 종목 소개 페이지에 적은 확인일 기준입니다. ` +
    '세율은 한국 거주자 일반 계좌 기준이며 세법은 바뀔 수 있습니다. 이 페이지는 정보 제공용이며 투자 자문이 아닙니다.',
  others: PAIRS.filter((other) => other.slug !== pair.slug).map((other) => ({ href: tickerVersusPath(other.slug), label: versusLabel(other) }))
});

/** 모든 비교 쌍의 slug — 사이트맵·RSS·테스트가 이 목록을 정본으로 쓴다. */
export const LISTING_VERSUS_SLUGS: readonly string[] = PAIRS.map((pair) => pair.slug);

export const findListingVersusPage = (slug: string): VersusPage | null => {
  const pair = PAIRS.find((candidate) => candidate.slug === slug.trim().toLowerCase());
  return pair ? toPage(pair) : null;
};

/** 이 종목이 들어간 비교 쌍들 — 종목 페이지가 "직접 투자 vs 국내 상장 비교" 링크를 건다. */
export const listingVersusLinksFor = (ticker: string): readonly { readonly href: string; readonly label: string }[] =>
  PAIRS.filter((pair) => pair.us === ticker || pair.kr === ticker).map((pair) => ({ href: tickerVersusPath(pair.slug), label: versusLabel(pair) }));
