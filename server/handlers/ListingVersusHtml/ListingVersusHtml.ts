/*
  ⚠ 다른 크롤러 HTML 핸들러와 같은 규약: 모듈 스코프에서 `import.meta.env` 를 읽는 코드를 끌고 오지 않는다.
  `@/shared/lib/listingVersus` 는 티커 콘텐츠·프리셋·세율 상수(순수 데이터)만 읽는다.
*/
import { escapeHtmlAttribute, escapeHtmlText, resolveSiteUrl, injectIntoRoot, applyDocumentMeta } from '@/shared/lib/og';
import { withSiteTitleSuffix } from '@/shared/constants/site';
import { CACHE_NO_STORE, CACHE_STATIC_CONTENT, fetchShellHtml, htmlResponse, jsonLdScript, redirectToRoot, toNodeHandler } from '@/shared/lib/server';
import { findListingVersusPage, type VersusColumn, type VersusPage } from '@/shared/lib/listingVersus';

/**
 * `/api/seo-html?surface=versus&pair=<slug>` — 미국 상장 vs 국내 상장 비교 지면(`/ticker/compare/<slug>`)의 크롤러 HTML.
 * 오늘 날짜에 매이지 않으므로 종목 페이지와 같은 정적 캐시를 쓴다(값은 배포로만 바뀐다).
 */

const columnHead = (column: VersusColumn): string =>
  column.href === null
    ? escapeHtmlText(column.name)
    : `<a href="${escapeHtmlAttribute(column.href)}">${escapeHtmlText(column.name)}</a>`;

const paragraphs = (items: readonly string[]): string => items.map((text) => `<p>${escapeHtmlText(text)}</p>`).join('');

export const renderVersusBody = (page: VersusPage): string => {
  const [us, kr] = page.columns;
  return (
    '<article>' +
    `<h1>${escapeHtmlText(page.heroTitle)}</h1>` +
    `<p>${escapeHtmlText(page.lede)}</p>` +
    `<table><caption>${escapeHtmlText(page.tableCaption)}</caption>` +
    `<thead><tr><th scope="col">항목</th><th scope="col">${columnHead(us)}</th><th scope="col">${columnHead(kr)}</th></tr></thead><tbody>` +
    page.rows
      .map((row) => `<tr><th scope="row">${escapeHtmlText(row.label)}</th><td>${escapeHtmlText(row.us)}</td><td>${escapeHtmlText(row.kr)}</td></tr>`)
      .join('') +
    '</tbody></table>' +
    `<h2>${escapeHtmlText(page.sameHeading)}</h2>${paragraphs(page.same)}` +
    `<h2>${escapeHtmlText(page.taxHeading)}</h2>${paragraphs(page.tax)}` +
    `<h2>${escapeHtmlText(page.chooseHeading)}</h2>${paragraphs(page.choose)}` +
    `<section id="faq"><h2>${escapeHtmlText(page.faqTitle)}</h2>` +
    page.faq.map((item) => `<h3>${escapeHtmlText(item.question)}</h3><p>${escapeHtmlText(item.answer)}</p>`).join('') +
    '</section>' +
    `<p>${escapeHtmlText(page.note)}</p>` +
    '<nav aria-label="관련 페이지"><h2>관련 페이지</h2><ul>' +
    page.columns
      .filter((column) => column.href !== null)
      .map((column) => `<li><a href="${escapeHtmlAttribute(column.href ?? '')}">${escapeHtmlText(column.name)} 소개</a></li>`)
      .join('') +
    page.others.map((other) => `<li><a href="${escapeHtmlAttribute(other.href)}">${escapeHtmlText(other.label)}</a></li>`).join('') +
    '<li><a href="/ticker/category/korea-listed">국내 상장 배당 ETF 모음</a></li>' +
    '</ul></nav>' +
    '</article>' +
    // 화면에 보이는 질문·답과 같은 문장이어야 한다(구조화 데이터 지침).
    jsonLdScript({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faq.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } }))
    })
  );
};

/** 웹 표준 핸들러 — 테스트가 `handler(new Request(...))` 로 직접 부른다. */
export async function handler(request: Request): Promise<Response> {
  const { origin, searchParams } = new URL(request.url);
  const shell = await fetchShellHtml(origin);
  if (shell === null) return redirectToRoot(origin);

  const page = findListingVersusPage(searchParams.get('pair') ?? '');
  // 모르는 쌍은 무치환 셸 200 + no-store — SPA 가 비교 허브로 보낸다(종목 페이지의 콘텐츠 없는 티커와 같은 처방).
  if (page === null) return htmlResponse(shell, 200, CACHE_NO_STORE);

  const siteUrl = resolveSiteUrl(request.url);
  const html = applyDocumentMeta(shell, {
    title: withSiteTitleSuffix(page.metaTitle),
    description: page.metaDescription,
    canonical: `${siteUrl}${page.path}`
  });
  return htmlResponse(injectIntoRoot(html, renderVersusBody(page)), 200, CACHE_STATIC_CONTENT);
}

/** ⚠ Vercel 이 실제로 호출하는 진입점. 어댑터를 벗기면 무응답으로 되돌아간다. */
export default toNodeHandler((request: Request) => handler(request));
