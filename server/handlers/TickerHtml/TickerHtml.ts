import {
  TICKER_DIVIDEND_EVENTS_COPY,
  TICKER_PAY_COPY,
  buildTickerDividendEvents,
  buildTickerPaySchedule,
  isMonthlyPayer,
  withDividendDescription,
  withPayDateTitle
} from '@/shared/lib/tickerPayDates';
import { listingVersusLinksFor } from '@/shared/lib/listingVersus';
/*
  ⚠ post-html.js / og.js / sitemap.js 와 동일 규약: 모듈 스코프에서 `import.meta.env` 를 읽는 코드를
  끌고 오면 Vercel Node 런타임에서 함수가 즉사한다(try/catch 로도 못 잡는 모듈 평가 단계). `@/shared/lib/og`
  는 순수 문자열 + process.env 조회만 담고 있어 안전하다. `@/shared/constants/tickers` 도 순수 데이터
  (+`resolveTickerEngineFacts` 는 `DIVIDEND_UNIVERSE` 프리셋을 read 만 한다)라 서버에서 import 해도
  안전하다 — `resolveTickerEngineFacts.ts`/`TickerContent.types.ts` 자체 주석이 이 전제를 명시한다.
  다만 소비는 **폴더 경로**로만 한다(`@/shared/constants/tickers`) — 최상위 `shared/constants` 배럴에는
  의도적으로 미연결이다(registry.ts 주석, 앱 엔트리 번들 오염 방지).
*/
import {
  escapeHtmlAttribute,
  escapeHtmlText,
  resolveSiteUrl,
  injectIntoRoot,
  applyDocumentMeta
} from '@/shared/lib/og';
import { withSiteTitleSuffix } from '@/shared/constants/site';
import {
  CACHE_NO_STORE,
  CACHE_STATIC_CONTENT,
  fetchShellHtml,
  htmlResponse,
  jsonLdScript,
  redirectToRoot,
  toNodeHandler
} from '@/shared/lib/server';
import {
  findTickerContentBySlug,
  listTickerContentByCategory,
  renderTickerContentTemplate,
  resolveTickerEngineFacts,
  TICKER_CATEGORY_IDS,
  TICKER_CATEGORY_LABEL,
  TICKER_CATEGORY_META,
  TICKER_CONTENT_LIST,
  isTickerCategoryId,
  tickerCategoryPath,
  type TickerCategoryId,
  type TickerContent,
  type TickerContentFaq,
  type TickerContentSection,
  type TickerContentStat,
  type TickerEngineFacts,
  type TickerRelatedLink,
  type TickerTopHoldings
} from '@/shared/constants/tickers';
import { DIVIDEND_EX_DATES_PATH, DIVIDEND_MONTHLY_PAY_PATH, DIVIDEND_TARGET_PATH, SIMULATOR_PATH } from '@/shared/constants/routes';
import {
  TICKER_INCOME_COPY,
  buildTickerIncomeAnswer,
  formatIncomeWon,
  formatPrincipalLabel
} from '@/shared/lib/tickerIncome';

/**
 * `/api/ticker-html?name=<slug|all>` — 티커 SEO 랜딩(`/ticker/:name`)의 **진입 HTML**.
 *
 * ## 런타임: Node.js — **`toNodeHandler` 어댑터 필수**
 * `export const config` 가 없으므로 Vercel 은 Node 런타임으로 배포하고 `(req, res)` 로 호출한다. 아래 웹
 * 표준 `handler` 를 그대로 default export 하면 `res.end()` 가 없어 **무응답 타임아웃**이 된다
 * (2026-07-20 실제 장애 — `api/*` 6개 전멸, PostHtml.ts 동일 주석 참고). Edge 는 선택지가 아니다
 * (Edge 번들러가 `@/` alias 를 못 푼다).
 *
 * ## PostHtml 과의 차이 — DB 조회가 없다
 * 글 상세(post-html)는 매 요청 Supabase REST 를 친다(존재/공개여부가 런타임에 바뀔 수 있어서). 티커
 * 콘텐츠는 **코드에 커밋된 정적 데이터**(`TICKER_CONTENT_REGISTRY`)라 이 함수는 외부 I/O 를 전혀 하지
 * 않는다(셸 fetch 제외) — 그래서 "일시적 조회 실패" 분기가 없고, 실패 갈래는 셸 자체를 못 읽는 극단
 * 하나뿐이다.
 *
 * ## "없는 티커"는 404 가 아니라 무치환 셸 200 (PostHtml 과 의도적으로 다르다)
 * `TICKER_CONTENT_REGISTRY` 는 `PresetTickerKey`(계산 유니버스 전체)의 **부분집합**만 담는다(registry.ts
 * 주석). 즉 시뮬레이터에서 계산 가능한 티커 중 SEO 콘텐츠가 없는 쪽이 대다수라는 전제다. 이건 "글이
 * 삭제됐다/비공개다" 같은 예외 상태가 아니라 "이 티커는 아직 콘텐츠를 안 만들었다"는 **정상적으로
 * 흔한 상태**라, 404 로 응답하면 검색엔진이 매 신규 티커 추가마다 일시적으로 404 였던 URL을 오래
 * 기억한다. 대신 셸을 그대로 200 으로 돌려 앱이 부팅하게 하고(라우터가 클라이언트 사이드에서 무엇을
 * 보여줄지 결정), no-store 로 캐시하지 않는다 — 콘텐츠가 다음 배포에 추가되면 다음 크롤에 바로
 * 반영되어야 하기 때문이다.
 *
 * ## `/ticker/all` 허브 (개별 티커가 아니다)
 * `all` 은 `TICKER_CONTENT_REGISTRY` 의 키가 될 수 없는 예약어다(`PresetTickerKey` 는 실제 티커 심볼만
 * 담아 이름 충돌이 없다). rewrite(`vercel.json`)는 `/ticker/:name` 하나로 이 경로도 함께 삼키므로,
 * 여기서 `name==='all'` 을 **가장 먼저** 분기해 개별 조회보다 앞서 허브 전용 메타·본문을 렌더한다 —
 * 이 순서를 바꾸면 허브가 "없는 티커" 취급을 받아 무치환 셸로 떨어진다.
 *
 * ## 본문 정화(sanitize)가 없는 이유
 * `PostHtml.ts` 는 `posts.body` 가 anon 키로 누구나 쓸 수 있는 신뢰 불가 입력이라 서버 DOMPurify를
 * 거친다. 여기 본문은 전부 `shared/constants/tickers/*.ts` 에 **코드로 커밋된** 콘텐츠라 그 위협 모델이
 * 없다 — 신뢰 경계는 "저장 XSS" 가 아니라 "콘텐츠 작성자가 실수로 넣은 마크업이 셸 구조를 깨는가"
 * 뿐이라, 문단·제목·FAQ는 전부 **텍스트 노드**(`escapeHtmlText`)로만 삽입해 애초에 마크업을 허용하지
 * 않는다(콘텐츠 데이터 타입도 문자열 배열이지 HTML이 아니다 — TickerContent.types.ts 참고).
 *
 * ## JSON-LD — 이 서버 경로가 유일한 삽입 지점
 * 런타임 JS로 `<script type="application/ld+json">` 을 넣으면 크롤러가 못 읽는다(analytics.ts:147
 * 주석 근거 — og:meta 런타임 갱신과 같은 함정). `index.html` 의 기존 `#structured-data` 스크립트(WebSite/
 * WebApplication)는 건드리지 않고, 티커 전용 `FinancialProduct`+`FAQPage`(또는 허브의 `ItemList`)를
 * **별도 script 태그**로 본문과 함께 주입한다.
 */

/**
 * 정적 콘텐츠 성공 캐시 — 24시간 신선도 / 7일 stale 허용.
 * 콘텐츠는 배포(코드 변경)에만 바뀌므로 post-html(5분)보다 훨씬 길게 잡아도 안전하다. 새 배포가 나가면
 * 함수 코드 자체가 새 버전으로 교체되므로 낡은 본문이 5분 안에라도 남을 일이 없다 — s-maxage 는
 * "같은 배포 내에서 얼마나 자주 다시 계산할까"의 문제일 뿐이다.
 */

/** 무치환 셸(없는 티커/name 부재) — **캐시하지 않는다**. 다음 배포로 콘텐츠가 생기면 바로 반영돼야 한다. */


/** `/ticker/all` 예약 슬러그. `PresetTickerKey`(실제 티커 심볼)와 충돌하지 않는다. */
const HUB_SLUG = 'all';
const HUB_PATH = `/ticker/${HUB_SLUG}`;
const HUB_META_TITLE = '배당 ETF·종목 SEO 소개 모음 — 배당률·배당성장·구성 한눈에';





/* -------------------------------------------------------------------------- */
/* 공통 메타 치환 — 개별 티커/허브가 공유                                          */
/* -------------------------------------------------------------------------- */


/* -------------------------------------------------------------------------- */
/* 개별 티커 페이지                                                              */
/* -------------------------------------------------------------------------- */

const tickerCanonical = (siteUrl: string, content: TickerContent): string => `${siteUrl}/ticker/${content.slug}`;

const applyTickerMeta = (shell: string, content: TickerContent, siteUrl: string): string =>
  applyDocumentMeta(shell, {
    // 검색어 "{티커} 배당일" — 화면(TickerDetailPage.utils)과 같은 함수.
    title: withSiteTitleSuffix(withPayDateTitle(content.metaTitle, content.ticker, buildTickerPaySchedule(content.ticker) !== null)),
    // 발표된 배당일을 설명 첫 문장으로 — 화면(TickerDetailPage.utils)과 같은 함수.
    description: withDividendDescription(content.metaDescription, buildTickerDividendEvents(content.ticker)),
    canonical: tickerCanonical(siteUrl, content)
  });

const renderText = (text: string, facts: TickerEngineFacts): string =>
  escapeHtmlText(renderTickerContentTemplate(text, facts));

const renderStat = (stat: TickerContentStat | undefined, facts: TickerEngineFacts): string => {
  if (!stat) return '';
  const caption = stat.caption ? `<p>${renderText(stat.caption, facts)}</p>` : '';
  return `<p class="stat"><strong>${renderText(stat.label, facts)}: ${renderText(stat.value, facts)}</strong></p>${caption}`;
};

const renderSection = (section: TickerContentSection, facts: TickerEngineFacts): string => {
  const paragraphs = section.paragraphs.map((paragraph) => `<p>${renderText(paragraph, facts)}</p>`).join('');
  const bullets =
    section.bullets && section.bullets.length > 0
      ? `<ul>${section.bullets.map((bullet) => `<li>${renderText(bullet, facts)}</li>`).join('')}</ul>`
      : '';
  const id = escapeHtmlAttribute(section.id);
  return `<section id="${id}"><h2>${renderText(section.heading, facts)}</h2>${paragraphs}${bullets}${renderStat(section.stat, facts)}</section>`;
};

/** 비중 표기 통일 — 데이터가 소수점 둘째 자리까지라 표시도 거기에 맞춘다(`1.5` → `1.50%`). */
const formatWeight = (weightPercent: number): string => `${weightPercent.toFixed(2)}%`;

/**
 * 상위 보유 종목 — **표(`<table>`)가 콘텐츠이고 차트는 장식이다.**
 *
 * 🔴 앱 화면의 파이 차트는 `<canvas>` 라 크롤러에게 **아무것도 아니다**. 이 페이지에 "무엇을 담고
 * 있는가"를 검색엔진·AI 요약이 읽게 하려면 목록이 반드시 이 서버 HTML 안에 텍스트로 있어야 한다
 * (`renderHero` 의 CTA 와 같은 논리 — 화면 확인으로는 절대 드러나지 않는 손실이다).
 *
 * 합계는 100%가 아니다. 그 사실을 `<tfoot>` 합계 행이 **숫자로 직접** 말하게 해서, 읽는 쪽이
 * "나머지"를 스스로 추정하다 잘못 결론 내리는 일을 막는다.
 */
const renderTopHoldings = (topHoldings: TickerTopHoldings | undefined): string => {
  if (!topHoldings || topHoldings.holdings.length === 0) return '';

  const { holdings, coveredWeightPercent, asOfDate, sourceLabel, sourceUrl, excludedNote } = topHoldings;
  const count = holdings.length;
  const rows = holdings
    .map(
      (holding, index) =>
        `<tr><td>${index + 1}</td><td>${escapeHtmlText(holding.symbol)}</td>` +
        `<td>${escapeHtmlText(holding.name)}</td><td>${escapeHtmlText(formatWeight(holding.weightPercent))}</td></tr>`
    )
    .join('');

  return (
    '<section id="top-holdings">' +
    '<h2>상위 보유 종목</h2>' +
    `<p>비중이 큰 상위 ${count}종입니다. 이 ${count}종을 모두 더한 비중은 ` +
    `${escapeHtmlText(formatWeight(coveredWeightPercent))}이며, 나머지 보유 종목은 이 표에 들어 있지 않습니다.</p>` +
    (excludedNote ? `<p>${escapeHtmlText(excludedNote)}</p>` : '') +
    '<table>' +
    `<caption>상위 보유 종목 ${count}종 (기준일 ${escapeHtmlText(asOfDate)})</caption>` +
    '<thead><tr><th>순위</th><th>티커</th><th>종목명</th><th>비중</th></tr></thead>' +
    `<tbody>${rows}</tbody>` +
    `<tfoot><tr><td colspan="3">상위 ${count}종 합계</td>` +
    `<td>${escapeHtmlText(formatWeight(coveredWeightPercent))}</td></tr></tfoot>` +
    '</table>' +
    `<p>출처: <a href="${escapeHtmlAttribute(sourceUrl)}" rel="nofollow noopener">${escapeHtmlText(sourceLabel)}</a>` +
    ` · 기준일 ${escapeHtmlText(asOfDate)}. 구성과 비중은 리밸런싱과 시세에 따라 계속 달라집니다.</p>` +
    '</section>'
  );
};

/**
 * "{티커}에 1억을 넣으면 매달 얼마?" 답 상자(2026-11-09) — 앱의 `TickerIncomeAnswer` 와 **같은 모델·같은 문장**.
 *
 * 검색어가 바로 이 질문이다("SCHD 1억 투자하면 월 배당금"). 🔴 네이버 수집기는 JS 를 돌리지 않을 수 있어
 * 앱에만 넣으면 그 질문의 답이 검색엔진에 **보이지 않는다** — `renderTopHoldings` 와 같은 논리다.
 * 배당이 없는 종목이면 빈 문자열(답이 아닌 "월 0원"을 내지 않는다).
 */
export const renderIncomeAnswer = (ticker: string): string => {
  const answer = buildTickerIncomeAnswer(ticker);
  if (!answer) return '';
  const copy = TICKER_INCOME_COPY;
  const { headline, rows, years } = answer;
  const [principalHead, nowHead, reinvestHead] = copy.tableHead(years);

  const body = rows
    .map(
      (row) =>
        `<tr><th scope="row">${escapeHtmlText(formatPrincipalLabel(row.principal))}</th>` +
        `<td>${escapeHtmlText(formatIncomeWon(row.monthlyAfterTax))}</td>` +
        `<td>${escapeHtmlText(formatIncomeWon(row.monthlyAfterReinvest))}</td></tr>`
    )
    .join('');

  return (
    '<section id="income-answer">' +
    `<h2>${escapeHtmlText(copy.heading(answer.ticker, headline.principal))}</h2>` +
    `<p>${escapeHtmlText(copy.nowLabel)}: <strong>월 ${escapeHtmlText(formatIncomeWon(headline.monthlyAfterTax))}</strong>` +
    ` (연 ${escapeHtmlText(formatIncomeWon(headline.annualAfterTax))})</p>` +
    `<p>${escapeHtmlText(copy.reinvestLabel(years))}: <strong>월 ${escapeHtmlText(formatIncomeWon(headline.monthlyAfterReinvest))}</strong>` +
    ` (${escapeHtmlText(copy.reinvestCaption(years))})</p>` +
    '<table>' +
    `<caption>${escapeHtmlText(copy.tableCaption)}</caption>` +
    `<thead><tr><th>${escapeHtmlText(principalHead)}</th><th>${escapeHtmlText(nowHead)}</th><th>${escapeHtmlText(reinvestHead)}</th></tr></thead>` +
    `<tbody>${body}</tbody>` +
    '</table>' +
    `<p>${escapeHtmlText(copy.assumption(answer))}</p>` +
    `<p><a href="${DIVIDEND_TARGET_PATH}">${escapeHtmlText(copy.toTarget)}</a></p>` +
    '</section>'
  );
};

/**
 * "{티커} 배당일" 답(2026-11-12) — 앱의 `TickerPaySchedule` 과 같은 모델·문장. 지급 월 근거가 없으면 빈 문자열.
 */
export const renderPaySchedule = (ticker: string): string => {
  const schedule = buildTickerPaySchedule(ticker);
  if (!schedule) return '';
  const copy = TICKER_PAY_COPY;
  const eventsCopy = TICKER_DIVIDEND_EVENTS_COPY;
  const events = buildTickerDividendEvents(ticker);
  const announced = events?.next ?? null;
  const eventRows = events?.tableRows ?? [];
  const eventsTable =
    eventRows.length > 0
      ? '<table>' +
        `<caption>${escapeHtmlText(eventsCopy.tableCaption(schedule.ticker))}</caption>` +
        `<thead><tr>${eventsCopy.tableHead.map((head) => `<th scope="col">${escapeHtmlText(head)}</th>`).join('')}</tr></thead>` +
        `<tbody>${eventRows
          .map(
            (row) =>
              `<tr><th scope="row">${escapeHtmlText(row.exLabel)}</th><td>${escapeHtmlText(row.payLabel)}</td>` +
              `<td>${escapeHtmlText(row.amountLabel)}</td><td>${escapeHtmlText(eventsCopy.statusLabel(row))}</td></tr>`
          )
          .join('')}</tbody></table>` +
        `<p>${escapeHtmlText(eventsCopy.note(events?.generatedAt ?? null, ticker))}</p>` +
        `<p><a href="${DIVIDEND_EX_DATES_PATH}">${escapeHtmlText(eventsCopy.allExDatesLink)}</a>` +
        (isMonthlyPayer(ticker) ? ` · <a href="${DIVIDEND_MONTHLY_PAY_PATH}">${escapeHtmlText(eventsCopy.monthlyPayLink)}</a>` : '') +
        '</p>'
      : '';
  const table =
    schedule.source === 'pay'
      ? '<table>' +
        `<thead><tr>${copy.tableHead.map((head) => `<th>${escapeHtmlText(head)}</th>`).join('')}</tr></thead>` +
        `<tbody>${schedule.rows
          .map(
            (row) =>
              `<tr><th scope="row">${row.month}월</th><td>${escapeHtmlText(row.payLabel)}</td><td>${escapeHtmlText(row.exLabel ?? '—')}</td></tr>`
          )
          .join('')}</tbody></table>`
      : '';
  return (
    '<section id="pay-schedule">' +
    `<h2>${escapeHtmlText(copy.heading(schedule.ticker))}</h2>` +
    (announced ? `<p>${escapeHtmlText(eventsCopy.nextLabel(announced))}: <strong>${escapeHtmlText(eventsCopy.nextValue(announced))}</strong></p>` : '') +
    (schedule.next ? `<p>${escapeHtmlText(copy.nextLabel)}: <strong>${escapeHtmlText(`${schedule.next.year}년 ${schedule.next.label}`)}</strong></p>` : '') +
    `<p>${escapeHtmlText(copy.cadenceLabel)}: ${escapeHtmlText(schedule.cadenceLabel)}</p>` +
    eventsTable +
    table +
    `<p>${escapeHtmlText(copy.sourceNote(schedule))}</p>` +
    `<p>${escapeHtmlText(copy.exNote)}</p>` +
    '</section>'
  );
};

const renderFaqs = (faqs: TickerContentFaq[], facts: TickerEngineFacts): string => {
  if (faqs.length === 0) return '';
  const items = faqs
    .map((faq) => `<div><h3>${renderText(faq.question, facts)}</h3><p>${renderText(faq.answer, facts)}</p></div>`)
    .join('');
  return `<section id="faq"><h2>자주 묻는 질문</h2>${items}</section>`;
};

/**
 * 관련 티커는 자신도 SEO 콘텐츠가 있을 때만 링크로 걷는다(`findTickerContentBySlug`) — 레지스트리는
 * 부분집합이라 없는 페이지로 링크하면 무치환 셸로 떨어지는 저품질 링크가 된다(registry.ts 주석 근거).
 * 콘텐츠가 아직 없으면 링크 없이 텍스트로만 남긴다.
 *
 * ⚠ **테스트를 위해 export 한다**(2026-08-06). 이 게이팅을 실제 데이터로 확인하려면 "콘텐츠가 없는
 * 관련 티커"가 데이터에 있어야 하는데, 티커가 59종이 되면서 그런 앵커가 사라졌다. 렌더러에 직접
 * 물어보는 편이 데이터가 차오르는 것과 무관하게 규칙을 잠근다(test/api/tickerHtml.test.ts).
 */
/** 미국 상장 vs 국내 상장 비교 지면 링크 — 그 쌍에 든 종목에만 선다(앱 화면의 관련 티커 블록과 같은 링크). */
export const renderVersusLinks = (ticker: string): string => {
  const links = listingVersusLinksFor(ticker);
  if (links.length === 0) return '';
  return (
    '<nav aria-label="직접 투자 vs 국내 상장 비교"><ul>' +
    links.map((link) => `<li><a href="${escapeHtmlAttribute(link.href)}">${escapeHtmlText(link.label)}</a></li>`).join('') +
    '</ul></nav>'
  );
};

export const renderRelatedTickers = (related: TickerRelatedLink[]): string => {
  if (related.length === 0) return '';
  const items = related
    .map((link) => {
      const label = escapeHtmlText(`${link.relationLabel} — ${link.ticker}`);
      const relatedContent = findTickerContentBySlug(link.ticker.toLowerCase());
      if (!relatedContent) return `<li>${label}</li>`;
      const href = escapeHtmlAttribute(`/ticker/${relatedContent.slug}`);
      return `<li><a href="${href}">${label}</a></li>`;
    })
    .join('');
  return `<section id="related"><h2>관련 티커</h2><ul>${items}</ul></section>`;
};

/**
 * 히어로 = h1 + 한 줄 소개 + **시뮬레이터로 가는 링크**.
 *
 * 마지막 줄이 이 페이지의 최종 목적지다. 앱(`TickerDetailPage.view.tsx` 의 `PrimaryCta`)에만 넣으면
 * **크롤러는 여전히 막다른 길을 본다** — 이 핸들러가 그리는 HTML 이 검색엔진이 읽는 전부다.
 * 두 곳의 라벨·목적지를 같게 유지하라.
 *
 * ⚠ 티커를 시뮬레이터에 프리필하는 배선은 아직 없다 — 시뮬레이터(`/simulator`)로만 보낸다.
 * 🔴 목적지는 `SIMULATOR_PATH` 다. 여기가 뒤처지면 11개 티커 페이지의 CTA 가 전부 엉뚱한 곳으로 가고,
 *   그걸 보는 것은 사용자가 아니라 **크롤러**라 화면 확인으로는 절대 드러나지 않는다.
 */
const renderHero = (content: TickerContent, facts: TickerEngineFacts): string =>
  `<h1>${escapeHtmlText(facts.ticker)} — ${escapeHtmlText(facts.koreanName)} (${escapeHtmlText(facts.englishName)})</h1>` +
  `<p class="hero-tagline">${renderText(content.heroTagline, facts)}</p>` +
  `<p class="hero-cta"><a href="${SIMULATOR_PATH}">${escapeHtmlText(facts.ticker)}로 계산해 보기</a></p>`;

/**
 * `FinancialProduct` — 엔진 6필드(가격 제외 배당률·성장률·기대수익·주기)는 `additionalProperty` 로
 * 곁들이되, 계산에 쓰이는 값이 아니라 **서술용 표시값**이라는 점은 `resolveTickerEngineFacts` 계약과
 * 동일(엔진에 절대 대입 안 함). `reference` 의 정적 사실(운용보수·상장연도)이 있으면 함께 싣는다.
 */
const buildFinancialProductSchema = (content: TickerContent, facts: TickerEngineFacts, canonical: string) => {
  const additionalProperty = [
    { '@type': 'PropertyValue', name: '배당률(세전, 명목)', value: facts.dividendYieldDisplay },
    { '@type': 'PropertyValue', name: '연 배당성장률(계산 가정)', value: facts.dividendGrowthDisplay },
    { '@type': 'PropertyValue', name: '기대 총수익률(계산 가정)', value: facts.expectedTotalReturnDisplay },
    { '@type': 'PropertyValue', name: '지급 주기', value: facts.frequencyLabel },
    ...(content.reference.expenseRatioPercent !== undefined
      ? [{ '@type': 'PropertyValue', name: '운용보수(총보수)', value: `${content.reference.expenseRatioPercent}%` }]
      : []),
    ...(content.reference.inceptionYear !== undefined
      ? [{ '@type': 'PropertyValue', name: '상장연도', value: String(content.reference.inceptionYear) }]
      : []),
    ...(content.reference.trackedIndex ? [{ '@type': 'PropertyValue', name: '추종 지수', value: content.reference.trackedIndex }] : []),
    /*
      상위 보유 종목은 **집계 한 줄만** 싣는다. schema.org 에는 펀드 구성종목을 담을 어휘가 없어서
      20종을 각각 PropertyValue 로 펴면 기존 4~7개짜리 속성 목록이 종목 나열로 뒤덮인다(구조화
      데이터 남용). 반면 "상위 N종이 전체의 몇 %인가 + 언제 기준인가"는 이 상품 자체의 성질이고
      운용보수·상장연도와 같은 층위다. 사람이 읽는 전체 목록은 위 `renderTopHoldings` 의 표가 갖는다.
    */
    ...(content.reference.topHoldings
      ? [
          {
            '@type': 'PropertyValue',
            name: `상위 ${content.reference.topHoldings.holdings.length}종 비중 합계`,
            value: `${formatWeight(content.reference.topHoldings.coveredWeightPercent)} (${content.reference.topHoldings.asOfDate} 기준)`
          }
        ]
      : [])
  ];

  return {
    '@type': 'FinancialProduct',
    name: `${facts.englishName} (${facts.ticker})`,
    alternateName: facts.koreanName,
    description: content.metaDescription,
    url: canonical,
    category: content.categoryIds.map((categoryId) => TICKER_CATEGORY_LABEL[categoryId]),
    additionalProperty
  };
};

const buildFaqPageSchema = (content: TickerContent, facts: TickerEngineFacts) => ({
  '@type': 'FAQPage',
  mainEntity: content.faqs.map((faq) => ({
    '@type': 'Question',
    name: renderTickerContentTemplate(faq.question, facts),
    acceptedAnswer: {
      '@type': 'Answer',
      text: renderTickerContentTemplate(faq.answer, facts)
    }
  }))
});

const buildTickerJsonLd = (content: TickerContent, facts: TickerEngineFacts, canonical: string): string =>
  jsonLdScript({
    '@context': 'https://schema.org',
    '@graph': [buildFinancialProductSchema(content, facts, canonical), buildFaqPageSchema(content, facts)]
  });

/**
 * 이 티커가 속한 **묶음으로 되돌아가는 링크**.
 *
 * 🔴 토픽 클러스터는 양방향이어야 성립한다 — 카테고리 허브가 개별 페이지로 내려보내기만 하고
 * 개별 페이지가 되올라오지 않으면 크롤러가 그 묶음을 "한 번 스쳐 가는 목록"으로 읽는다.
 * 한 티커가 여러 묶음에 속할 수 있어(`categoryIds` 는 배열) 전부 낸다.
 */
const renderCategoryBacklinks = (content: TickerContent): string => {
  if (content.categoryIds.length === 0) return '';

  const items = content.categoryIds
    .map(
      (categoryId) =>
        `<li><a href="${escapeHtmlAttribute(tickerCategoryPath(categoryId))}">` +
        `${escapeHtmlText(TICKER_CATEGORY_LABEL[categoryId])}</a></li>`
    )
    .join('');

  return `<nav class="categories"><h2>이 종목이 속한 묶음</h2><ul>${items}</ul></nav>`;
};

const injectTickerBody = (shell: string, content: TickerContent, siteUrl: string): string => {
  const facts = resolveTickerEngineFacts(content.ticker);
  const canonical = tickerCanonical(siteUrl, content);

  const article =
    '<article>' +
    renderHero(content, facts) +
    renderIncomeAnswer(content.ticker) +
    renderPaySchedule(content.ticker) +
    content.sections.map((section) => renderSection(section, facts)).join('') +
    renderTopHoldings(content.reference.topHoldings) +
    renderFaqs(content.faqs, facts) +
    renderRelatedTickers(content.relatedTickers) +
    renderVersusLinks(content.ticker) +
    renderCategoryBacklinks(content) +
    `<p class="disclaimer">${escapeHtmlText(content.disclaimer)}</p>` +
    '</article>' +
    buildTickerJsonLd(content, facts, canonical);

  return injectIntoRoot(shell, article);
};

/* -------------------------------------------------------------------------- */
/* `/ticker/all` 허브                                                          */
/* -------------------------------------------------------------------------- */

const buildHubDescription = (): string =>
  `${TICKER_CONTENT_LIST.length}개 배당 ETF·종목의 배당률·배당성장률·운용보수·구성 기준을 정리했습니다. 관심 있는 티커를 선택해 자세히 확인해 보세요.`;

const HUB_DISCLAIMER =
  '이 페이지는 정보 제공을 목적으로 하며 투자 자문이 아닙니다. 배당률·주가·운용보수·세금 등은 시장 상황과 정책에 따라 변동될 수 있습니다.';

const applyHubMeta = (shell: string, siteUrl: string): string =>
  applyDocumentMeta(shell, { title: withSiteTitleSuffix(HUB_META_TITLE), description: buildHubDescription(), canonical: `${siteUrl}${HUB_PATH}` });

const renderHubCategorySections = (): string =>
  (Object.keys(TICKER_CATEGORY_LABEL) as TickerCategoryId[])
    .map((categoryId) => {
      const entries = listTickerContentByCategory(categoryId);
      if (entries.length === 0) return '';
      const items = entries
        .map((entry) => {
          const href = escapeHtmlAttribute(`/ticker/${entry.slug}`);
          const label = escapeHtmlText(`${entry.ticker} — ${entry.metaTitle}`);
          return `<li><a href="${href}">${label}</a></li>`;
        })
        .join('');
      return `<section><h2>${escapeHtmlText(TICKER_CATEGORY_LABEL[categoryId])}</h2><ul>${items}</ul></section>`;
    })
    .join('');

/** 허브는 목록 페이지라 `ItemList` — `BreadcrumbList` 는 상위 계층이 하나뿐이라 생략(과설계 회피). */
const buildHubJsonLd = (siteUrl: string): string =>
  jsonLdScript({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: TICKER_CONTENT_LIST.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${siteUrl}/ticker/${entry.slug}`,
      name: `${entry.ticker} — ${entry.metaTitle}`
    }))
  });

const injectHubBody = (shell: string, siteUrl: string): string => {
  const article =
    '<article>' +
    `<h1>${escapeHtmlText(HUB_META_TITLE)}</h1>` +
    `<p>${escapeHtmlText(buildHubDescription())}</p>` +
    renderHubCategorySections() +
    `<p class="disclaimer">${escapeHtmlText(HUB_DISCLAIMER)}</p>` +
    '</article>' +
    buildHubJsonLd(siteUrl);

  return injectIntoRoot(shell, article);
};

/* -------------------------------------------------------------------------- */
/* `/ticker/category/:id` 카테고리 허브                                          */
/* -------------------------------------------------------------------------- */

/**
 * 전체 허브(`/ticker/all`)와 개별 티커 사이의 **중간 계층**.
 *
 * 🔴 왜 필요한가: 티커 페이지 109개가 허브 하나에만 매달려 있어 토픽 클러스터가 형성되지 않는다.
 * "커버드콜 ETF 비교" 같은 **묶음 단위 검색어**를 받을 페이지가 없고, 개별 페이지로 가는 내부 링크가
 * 한 단계뿐이라 권위가 분산된다.
 *
 * 이 화면의 콘텐츠는 **목록**이다 — 앱이 React 로 그리면 JS 없는 크롤러에겐 빈 셸이므로,
 * 목록·기준·주의를 이 HTML 안에 텍스트로 낸다(`renderTopHoldings` 와 같은 논리).
 */
const categoryCanonical = (siteUrl: string, categoryId: TickerCategoryId): string =>
  `${siteUrl}${tickerCategoryPath(categoryId)}`;

const renderCategoryList = (categoryId: TickerCategoryId): string => {
  const entries = listTickerContentByCategory(categoryId);
  if (entries.length === 0) return '';

  const items = entries
    .map((entry) => {
      const href = escapeHtmlAttribute(`/ticker/${entry.slug}`);
      return (
        `<li><a href="${href}">${escapeHtmlText(`${entry.ticker} — ${entry.metaTitle}`)}</a>` +
        ` — ${escapeHtmlText(entry.heroTagline)}</li>`
      );
    })
    .join('');

  return `<section id="members"><h2>${escapeHtmlText(
    `${TICKER_CATEGORY_LABEL[categoryId]} ${entries.length}종`
  )}</h2><ul>${items}</ul></section>`;
};

/** 형제 카테고리로 가는 링크 — 크롤러가 이 가족을 다 찾아가는 경로다(GuideHtml.renderRelated 와 같은 취지). */
const renderSiblingCategories = (currentId: TickerCategoryId): string => {
  const others = TICKER_CATEGORY_IDS.filter(
    (categoryId) => categoryId !== currentId && listTickerContentByCategory(categoryId).length > 0
  );
  if (others.length === 0) return '';

  const items = others
    .map(
      (categoryId) =>
        `<li><a href="${escapeHtmlAttribute(tickerCategoryPath(categoryId))}">` +
        `${escapeHtmlText(TICKER_CATEGORY_LABEL[categoryId])}</a></li>`
    )
    .join('');

  return `<nav class="related"><h2>다른 묶음</h2><ul>${items}</ul>` +
    `<p><a href="${escapeHtmlAttribute(HUB_PATH)}">${escapeHtmlText('전체 목록 보기')}</a></p></nav>`;
};

/**
 * `ItemList` + `BreadcrumbList`.
 * 허브(`/ticker/all`)와 달리 여기는 **상위 계층이 둘**(전체 허브 → 이 묶음)이라 breadcrumb 이 실제
 * 정보를 담는다 — 검색결과에 계층이 노출되고 크롤러가 사이트 구조를 읽는다.
 */
const buildCategoryJsonLd = (categoryId: TickerCategoryId, siteUrl: string): string =>
  jsonLdScript([
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: TICKER_CATEGORY_LABEL[categoryId],
      itemListElement: listTickerContentByCategory(categoryId).map((entry, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${siteUrl}/ticker/${entry.slug}`,
        name: `${entry.ticker} — ${entry.metaTitle}`
      }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '배당 ETF·종목', item: `${siteUrl}${HUB_PATH}` },
        {
          '@type': 'ListItem',
          position: 2,
          name: TICKER_CATEGORY_LABEL[categoryId],
          item: categoryCanonical(siteUrl, categoryId)
        }
      ]
    }
  ]);

const injectCategoryBody = (shell: string, categoryId: TickerCategoryId, siteUrl: string): string => {
  const meta = TICKER_CATEGORY_META[categoryId];
  const article =
    '<article>' +
    `<h1>${escapeHtmlText(meta.metaTitle)}</h1>` +
    `<p>${escapeHtmlText(meta.description)}</p>` +
    `<p class="caution">${escapeHtmlText(meta.caution)}</p>` +
    renderCategoryList(categoryId) +
    `<p class="cta"><a href="${escapeHtmlAttribute(SIMULATOR_PATH)}">` +
    `${escapeHtmlText('이 묶음으로 배당 재투자 계산해 보기')}</a></p>` +
    renderSiblingCategories(categoryId) +
    `<p class="disclaimer">${escapeHtmlText(HUB_DISCLAIMER)}</p>` +
    '</article>' +
    buildCategoryJsonLd(categoryId, siteUrl);

  return injectIntoRoot(shell, article);
};

/**
 * `/api/seo-html?surface=ticker-category&id=<카테고리>` — 카테고리 허브의 진입 HTML.
 * 🔴 **새 서버리스 함수가 아니다** — `SeoHtml` 이 지면(surface)으로 갈라 부르므로 함수 칸(12/12)을 쓰지 않는다.
 */
export async function categoryHandler(request: Request): Promise<Response> {
  const { origin, searchParams } = new URL(request.url);
  const idParam = (searchParams.get('id') ?? '').trim().toLowerCase();

  const shell = await fetchShellHtml(origin);
  if (shell === null) return redirectToRoot(origin);

  // 모르는 카테고리는 무치환 셸 200 + no-store — 개별 티커와 같은 처방(앱이 부팅해 라우터가 판단).
  if (!isTickerCategoryId(idParam)) return htmlResponse(shell, 200, CACHE_NO_STORE);

  const siteUrl = resolveSiteUrl(request.url);
  const meta = TICKER_CATEGORY_META[idParam];
  const withMeta = applyDocumentMeta(shell, {
    title: withSiteTitleSuffix(meta.metaTitle),
    description: meta.description,
    canonical: categoryCanonical(siteUrl, idParam)
  });

  return htmlResponse(injectCategoryBody(withMeta, idParam, siteUrl), 200, CACHE_STATIC_CONTENT);
}

/** 웹 표준 핸들러 — `test/api/tickerHtml.test.ts` 가 `handler(new Request(...))` 로 직접 호출한다. */
export async function handler(request: Request): Promise<Response> {
  const { origin, searchParams } = new URL(request.url);
  const nameParam = (searchParams.get('name') ?? '').trim().toLowerCase();

  // 1) index.html 셸. 이 경로는 rewrite 대상이 아니라 재진입이 없다(post-html.ts와 동일 전제).
  const shell = await fetchShellHtml(origin);
  if (shell === null) return redirectToRoot(origin);

  // 2) name이 없으면(방어) 무치환 셸 200. 앱이 부팅해 라우터가 알아서 처리한다.
  if (!nameParam) return htmlResponse(shell, 200, CACHE_NO_STORE);

  const siteUrl = resolveSiteUrl(request.url);

  // 3) `/ticker/all` 허브 — 개별 티커 조회보다 먼저 분기한다(위 "허브" 주석 근거).
  if (nameParam === HUB_SLUG) {
    return htmlResponse(injectHubBody(applyHubMeta(shell, siteUrl), siteUrl), 200, CACHE_STATIC_CONTENT);
  }

  // 4) 콘텐츠가 없는 티커는 404가 아니라 무치환 셸 200 + no-store (위 "없는 티커" 주석 근거).
  const content = findTickerContentBySlug(nameParam);
  if (!content) return htmlResponse(shell, 200, CACHE_NO_STORE);

  return htmlResponse(injectTickerBody(applyTickerMeta(shell, content, siteUrl), content, siteUrl), 200, CACHE_STATIC_CONTENT);
}

/** ⚠ Vercel 이 실제로 호출하는 진입점. 어댑터를 벗기면 무응답으로 되돌아간다(위 "런타임" 주석). */
export default toNodeHandler(handler);
