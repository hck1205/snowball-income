/**
 * 라우트별 **정적 셸**의 정본 — 빌드가 이 목록대로 `dist/<path>.html` 을 굽는다.
 *
 * ## 🔴 무엇을 고치는 목록인가
 * 이 앱은 SPA 라서 색인 대상 라우트가 전부 **같은 `index.html`(= 랜딩 셸)** 을 받는다. 앱은
 * `useDocumentMeta` 로 런타임에 제목·설명·canonical 을 고치지만 **JS 를 실행하지 않는 크롤러**는
 * 그 수정을 보지 못한다. 그쪽 눈에는 사이트맵에 올린 라우트 십수 개가 **제목도 canonical 도 본문도
 * 랜딩과 완전히 같은 중복 페이지**다 — robots.txt 로 네이버(Yeti)·다음(Daumoa)을 명시 허용해 놓고
 * 정작 그들에게는 한 페이지만 보여 주고 있었다(2026-08-14 실측: 14개 라우트).
 *
 * ## 🔴 왜 서버리스 함수가 아니라 정적 파일인가
 * Vercel Hobby 함수 상한이 **12개인데 이미 12개**다(`tools/apiBundle/manifest.mjs`). 정적 파일은
 * 그 칸을 쓰지 않고, 엣지에서 셸을 fetch·치환하는 방식과 달리 일반 방문자에게 지연도 더하지 않는다.
 *
 * ## 문구는 화면이 쓰는 것을 그대로 쓴다
 * 각 항목은 그 화면이 `useDocumentMeta` 에 넘기는 **바로 그 상수**를 참조한다. 새로 쓰지 않는 이유는
 * 하나다 — 두 벌이 되면 정적 HTML 과 탭 제목이 조용히 갈라진다.
 * 🔴 새 라우트를 사이트맵에 올리면 여기에도 넣어라. `test/seo/routeShells.test.ts` 가 사이트맵과
 *    이 목록의 **양방향 일치**를 강제하므로, 빠뜨리면 테스트가 먼저 빨개진다.
 *
 * ⚠ 동적 라우트(`/ticker/:name`·`/guide/:slug`·`/community/:kind/:id`·배당 목록)는 여기 없다 —
 *   그쪽은 이미 `vercel.json` rewrite → 서버 렌더 핸들러가 라우트별 HTML 을 만든다.
 */
import { CONGRESS_COPY } from '../../pages/Congress/copy';
import { DIVIDEND_CALENDAR_COPY } from '../../pages/DividendCalendar/copy';
import { DIVIDEND_TARGET_COPY } from '../../pages/DividendTarget/copy';
import { HIPPO_STATS_COPY } from '../../pages/HippoStats/copy';
import { INVESTORS_COPY } from '../../pages/Investors/copy';
import { KOREA_ASSEMBLY_COPY } from '../../pages/KoreaAssembly/copy';
import { MARKET_CALENDAR_COPY } from '../../pages/MarketCalendar/copy';
import { MARKET_PULSE_COPY } from '../../pages/MarketPulse/copy';
import { NPS_COPY } from '../../pages/Nps/copy';
import { PORTFOLIO_COPY } from '../../pages/Portfolio/copy';
import { ETF_MIX_COPY, TICKER_COMPARE_COPY } from '../../pages/Ticker/copy';
import { PRIVACY_DOCUMENT, TERMS_DOCUMENT } from '../../pages/Legal/copy';
import { COMMUNITY_COPY } from '../../shared/constants/community';
import { SIMULATOR_COPY } from '../../shared/constants/simulator';
import {
  ABOUT_PATH,
  DIVIDEND_TARGET_AMOUNT_PAGES_MAN,
  DIVIDEND_TARGET_PATH,
  MARKET_FOMC_GUIDE_PATH,
  MARKET_HOLIDAY_GUIDE_YEARS,
  MARKET_WEEK_GUIDE_PATH,
  SIMULATOR_PATH,
  dividendTargetAmountPath,
  marketHolidayGuidePath
} from '../../shared/constants/routes';
import { DEFAULT_MONTHLY_TARGET_MAN, formatManWon } from '../../pages/DividendTarget/utils';
import { renderDividendTargetShellBody } from './dividendTargetShell';
import { renderDividendTaxShellBody } from './dividendTaxShell';
import { DIVIDEND_TAX_COPY } from '../../pages/DividendTax/copy';
import { renderRetirementIncomeShellBody } from './retirementIncomeShell';
import { RETIREMENT_INCOME_COPY } from '../../pages/RetirementIncome/copy';
import { renderFomcGuideShellBody, renderHolidayGuideShellBody, renderWeekGuideShellBody } from './marketGuideShell';
import { MARKET_GUIDE_COPY } from '../../pages/MarketGuide/copy';
import { LANDING_COPY } from '../../pages/Landing/copy';
import { buildFomcGuidePage } from '../../shared/lib/marketGuide';
import { renderDividendExDatesShellBody } from './dividendExDatesShell';
import { EX_DATE_GUIDE_COPY, buildExDateGuide } from '../../shared/lib/dividendExDates';

/** FOMC 지면 제목의 해 — **빌드 시각** 기준(남은 회의가 있는 해). 시장 데이터 갱신 PR 마다 재배포된다. */
const FOMC_GUIDE_YEARS = buildFomcGuidePage(new Date()).years;

export type RouteShell = {
  /** 라우트 경로. `dist/<path>.html` 과 `vercel.json` rewrite 의 키가 된다. */
  path: string;
  /** `<title>`·og:title 원본. 사이트명 접미는 빌드가 붙인다(런타임 훅과 같은 형태). */
  title: string;
  /** meta description·og:description. */
  description: string;
  /**
   * 이 라우트가 **자기 본문 HTML 을 갖는다**면 그 파일(저장소 루트 기준 경로).
   *
   * 비워 두면 빌드가 `<h1>제목</h1><p>설명</p>` 만 넣는다 — 대부분의 화면은 그것으로 충분하다
   * (크롤러에게 "이 주소는 무엇인가"만 답하면 되고, 본문은 JS 가 그린다).
   * 🔴 `/about` 만 이것을 쓴다. 그 화면은 **본문 자체가 콘텐츠**(설명 여섯 장 + FAQ)라서, 요약
   *   두 줄로 줄이면 이 사이트의 유일한 설명형 색인 대상이 빈 껍데기가 된다.
   * ⚠ 파일 안의 `<!--SNOWBALL_STATIC_EXAMPLE-->` 는 빌드가 실제 계산 결과로 치환한다
   *   (`index.html` 과 같은 처리 — vite.config.ts).
   */
  bodyFile?: string;
  /**
   * 이 라우트에만 붙일 `<head>` 조각(저장소 루트 기준 경로). `</head>` 직전에 들어간다.
   * 🔴 `/about` 의 `FAQPage` JSON-LD 가 유일한 사용처다. **페이지 수준 타입이라 그 FAQ 가 화면에
   *   보이는 주소에만 있어야 한다** — 이유는 `shared/lib/seo/faqStructuredData.ts`.
   */
  headFile?: string;
  /**
   * 빌드 때 **계산해서 굽는** 본문 HTML(2026-11-09). `bodyFile` 이 손으로 쓴 정적 문서라면 이것은 데이터에서
   * 파생된 본문이다(`/dividend/how-much` 의 종목별 필요 원금 표). 둘 다 있으면 `bodyFile` 이 이긴다.
   */
  bodyHtml?: string;
};

/** 이번 달 배당락일 지면 — 빌드 시각의 달. */
const EX_DATE_GUIDE = buildExDateGuide();

export const ROUTE_SHELLS: readonly RouteShell[] = [
  { path: SIMULATOR_PATH, title: SIMULATOR_COPY.meta.title, description: SIMULATOR_COPY.meta.description },
  /*
   * 긴 안내문(2026-08-27 이전까지 `/` 였다).
   *
   * 🔴 이 저장소에서 **본문 파일과 head 조각을 둘 다 갖는 유일한 라우트**다. 그 둘은 원래
   *   `index.html` 안에 있었는데, `/` 가 목표 여섯 화면으로 바뀌면서 이 주소로 함께 옮겼다.
   *   `/` 와 같은 본문을 내려주면 두 색인 대상이 중복 콘텐츠가 되므로 되돌리지 마라.
   * ⚠ 제목·설명은 **화면이 쓰는 카피 그대로**다(`LANDING_COPY.hero`). 새로 쓰면 정적 HTML 과
   *   화면이 갈린다 — 이 목록 머리말의 규약.
   */
  {
    path: ABOUT_PATH,
    title: LANDING_COPY.hero.title,
    description: LANDING_COPY.hero.lede,
    bodyFile: 'tools/seo/shells/about.body.html',
    headFile: 'tools/seo/shells/about.head.html'
  },
  {
    path: '/dividend/calendar',
    title: DIVIDEND_CALENDAR_COPY.meta.title,
    description: DIVIDEND_CALENDAR_COPY.meta.description
  },
  { path: '/dividend/portfolio', title: PORTFOLIO_COPY.meta.title, description: PORTFOLIO_COPY.meta.description },
  /*
   * 월 배당 필요 원금(2026-11-01). 검색 유입을 받으려고 만든 지면이라 셸이 없으면 존재 이유가 없다 —
   * JS 를 안 돌리는 크롤러(Yeti·Daumoa)에게 이 주소는 빈 앱 셸로만 보인다.
   * 2026-11-09: 종목별 필요 원금 표를 빌드 때 굽는다(`bodyHtml` ← `dividendTargetShell.ts`).
   */
  {
    path: DIVIDEND_TARGET_PATH,
    title: DIVIDEND_TARGET_COPY.meta.title,
    description: DIVIDEND_TARGET_COPY.meta.description,
    // 화면의 기본 금액(250만원) 그대로의 표 — 크롤러가 읽는 숫자와 JS 가 그리는 첫 화면이 같다.
    bodyHtml: renderDividendTargetShellBody(DEFAULT_MONTHLY_TARGET_MAN)
  },
  /*
   * 금액별 고정 주소(2026-11-09) — "월 100만원 배당 받으려면" 같은 검색어 하나에 지면 하나.
   * 제목·설명은 화면(`DividendTargetPage` 의 금액 분기)과 같은 카피(`amountMeta`)다.
   */
  ...DIVIDEND_TARGET_AMOUNT_PAGES_MAN.map((monthlyMan) => ({
    path: dividendTargetAmountPath(monthlyMan),
    title: DIVIDEND_TARGET_COPY.amountMeta.title(formatManWon(monthlyMan)),
    description: DIVIDEND_TARGET_COPY.amountMeta.description(formatManWon(monthlyMan)),
    bodyHtml: renderDividendTargetShellBody(monthlyMan)
  })),
  /* 미국 배당 세금·건보료 계산기(2026-11-12) — 월 배당별 세금·보험료 표를 빌드 때 굽는다. */
  {
    path: '/dividend/tax',
    title: DIVIDEND_TAX_COPY.meta.title,
    description: DIVIDEND_TAX_COPY.meta.description,
    bodyHtml: renderDividendTaxShellBody()
  },
  /* 은퇴 후 월 소득 계산기(2026-11-13) — 기본 조건의 나이별 월 소득 표를 빌드 때 굽는다. */
  {
    path: '/retirement/income',
    title: RETIREMENT_INCOME_COPY.meta.title,
    description: RETIREMENT_INCOME_COPY.meta.description,
    bodyHtml: renderRetirementIncomeShellBody()
  },
  { path: '/ticker/compare', title: TICKER_COMPARE_COPY.meta.title, description: TICKER_COMPARE_COPY.meta.description },
  { path: '/ticker/overlap', title: ETF_MIX_COPY.meta.title, description: ETF_MIX_COPY.meta.description },
  /*
   * 투자 성향 테스트(2026-08-17). JS 를 실행하지 않는 크롤러에게도 제목·설명·canonical 이 가야
   * "투자 성향 테스트" 검색어로 발견된다 — 셸이 없으면 이 주소는 빈 앱 셸로만 보인다.
   * 🔴 결과(`?t=…&s=…`)는 셸을 갖지 않는다. 개인 결과라 색인 가치가 0 이고, 유형 수만큼 같은 화면이
   *   색인되는 것을 막아야 한다(사이트맵에도 클린 URL 만 넣는 이유와 같다).
   */
  {
    path: '/investor-type',
    title: '투자 성향 테스트 — 12문항으로 보는 내 투자 성향',
    description:
      '집중도·목적·변동성·시간 네 축을 12문항으로 살펴 여섯 유형 중 어디에 가까운지 보여 드립니다. 공시된 13F 에서 비슷한 모습을 보이는 투자자와 결이 맞는 구성 예시도 함께 확인하실 수 있습니다. 투자 자문이 아닙니다.'
  },
  { path: '/market/pulse', title: MARKET_PULSE_COPY.documentTitle, description: MARKET_PULSE_COPY.metaDescription },
  { path: '/market/stats', title: HIPPO_STATS_COPY.documentTitle, description: HIPPO_STATS_COPY.metaDescription },
  {
    path: '/market/us-calendar',
    title: MARKET_CALENDAR_COPY.meta.title,
    description: MARKET_CALENDAR_COPY.meta.description
  },
  /*
   * 미국 증시 안내 지면(2026-11-11) — 검색어 하나에 지면 하나("미국 증시 휴장일 2027", "FOMC 일정",
   * "이번 주 미국 증시 일정"). 날짜 표를 빌드 때 굽는다(`marketGuideShell.ts`).
   */
  ...MARKET_HOLIDAY_GUIDE_YEARS.map((year) => ({
    path: marketHolidayGuidePath(year),
    title: MARKET_GUIDE_COPY.holidays.title(year),
    description: MARKET_GUIDE_COPY.holidays.description(year),
    bodyHtml: renderHolidayGuideShellBody(year)
  })),
  {
    path: MARKET_FOMC_GUIDE_PATH,
    title: MARKET_GUIDE_COPY.fomc.title(FOMC_GUIDE_YEARS),
    description: MARKET_GUIDE_COPY.fomc.description(FOMC_GUIDE_YEARS),
    bodyHtml: renderFomcGuideShellBody()
  },
  {
    /* 이번 달 배당락일(2026-12-11) — 제목의 "N월"은 빌드 시각 기준(배당 공시 주간 갱신으로 재배포된다). */
    path: '/dividend/ex-dates',
    title: EX_DATE_GUIDE_COPY.title(EX_DATE_GUIDE),
    description: EX_DATE_GUIDE_COPY.description(EX_DATE_GUIDE),
    bodyHtml: renderDividendExDatesShellBody(EX_DATE_GUIDE)
  },
  {
    path: MARKET_WEEK_GUIDE_PATH,
    title: MARKET_GUIDE_COPY.week.title,
    description: MARKET_GUIDE_COPY.week.description,
    bodyHtml: renderWeekGuideShellBody()
  },
  { path: '/portfolio/congress', title: CONGRESS_COPY.meta.title, description: CONGRESS_COPY.meta.description },
  {
    path: '/portfolio/korea-assembly',
    title: KOREA_ASSEMBLY_COPY.meta.title,
    description: KOREA_ASSEMBLY_COPY.meta.description
  },
  { path: '/portfolio/nps', title: NPS_COPY.meta.title, description: NPS_COPY.meta.description },
  { path: '/portfolio/investors', title: INVESTORS_COPY.meta.title, description: INVESTORS_COPY.meta.description },
  /*
   * 파이어족들 — 커뮤니티 목록이지만 **자기 콘텐츠가 있는 화면**이다(운영자가 고른 영상 모음).
   * 글 상세와 달리 서버 렌더 핸들러가 없어 셸이 유일한 정적 표면이다.
   */
  { path: '/community/firenow', title: COMMUNITY_COPY.fire.title, description: COMMUNITY_COPY.fire.subtitle },
  /*
   * 법무 고지문 둘. 검색 유입이 목적이 아니라 **구글 OAuth 심사가 이 URL 을 읽는다** —
   * 랜딩 제목·본문이 실려 나가면 심사자가 "방침 문서가 아니다"로 읽을 여지가 있다.
   * 🔴 `title` 은 **접미 없는 앞자리**만 준다. 빌드가 ` - Hungry Hippo` 를 붙여
   *   `LegalDocument` 가 런타임에 쓰는 `documentTitle` 과 정확히 같아진다(가드가 잠근다).
   */
  { path: '/privacy', title: PRIVACY_DOCUMENT.title, description: PRIVACY_DOCUMENT.lede },
  { path: '/terms', title: TERMS_DOCUMENT.title, description: TERMS_DOCUMENT.lede }
];

/**
 * 셸을 굽지 **않는** 사이트맵 라우트와 그 이유. 목록에서 빠진 것이 "빠뜨린 것"인지 "정한 것"인지
 * 구분하려고 명시한다 — 이유 없는 누락은 테스트가 잡는다.
 */
export const ROUTE_SHELL_EXCLUSIONS: Readonly<Record<string, string>> = {
  '/': '랜딩 자신. index.html 이 곧 이 라우트의 셸이다',
  '/sitemap': '사이트 색인. 링크 묶음이 전부라 셸에 담을 고유 본문이 없고, 크롤러는 sitemap.xml 을 읽는다'
};
