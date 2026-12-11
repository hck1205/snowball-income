/*
  ⚠ 다른 크롤러 HTML 핸들러와 같은 규약: 모듈 스코프에서 `import.meta.env` 를 읽는 코드를 끌고 오지 않는다.
  `@/shared/lib/dividendDates` 는 커밋된 JSON(배당 공시·시장 데이터)과 순수 함수뿐이라 서버에서 안전하다.
*/
import { escapeHtmlAttribute, escapeHtmlText, resolveSiteUrl, injectIntoRoot, applyDocumentMeta } from '@/shared/lib/og';
import { withSiteTitleSuffix } from '@/shared/constants/site';
import { CACHE_NO_STORE, fetchShellHtml, htmlResponse, jsonLdScript, redirectToRoot, toNodeHandler } from '@/shared/lib/server';
import { DIVIDEND_EX_DATES_PATH, DIVIDEND_MONTHLY_PAY_PATH, MARKET_WEEK_GUIDE_PATH } from '@/shared/constants/routes';
import {
  EX_DATE_GUIDE_COPY,
  MONTHLY_PAY_GUIDE_COPY,
  buildExDateGuide,
  buildMonthlyPayGuide,
  kstCalendarDate,
  type ExDateGuide,
  type ExDateRow,
  type MonthlyPayGuide
} from '@/shared/lib/dividendDates';

/**
 * `/api/seo-html?surface=dividend-dates&page=<ex-dates|monthly>` — 배당 **날짜** 지면의 크롤러 HTML.
 *
 * ## 왜 빌드 셸이 아니라 요청 시점인가 (2026-12-11)
 * 이 지면들은 **오늘에 매인다** — 제목의 "12월", 구분(배당락 전·지급 전·지급 완료), 이번 달/지난달 구획.
 * 빌드 때 구우면 월초에 다음 배포가 나갈 때까지 지난달 제목이 남는다. 요청마다 **한국 시각**으로 그린다.
 * 공시 데이터는 여전히 배포(주간 갱신 PR)로만 바뀐다.
 *
 * ⚠ 캐시는 정적 콘텐츠(24시간)보다 짧게 1시간 — 날짜가 바뀌는 자정 무렵에 하루 묵은 구분이 오래 남지 않게.
 */
const CACHE_DATED_CONTENT = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400';

export type DatedDocument = {
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly bodyHtml: string;
};

type Faq = readonly { readonly question: string; readonly answer: string }[];

const RELATED = [
  { href: DIVIDEND_EX_DATES_PATH, label: '이번 달 배당락일' },
  { href: DIVIDEND_MONTHLY_PAY_PATH, label: '월배당 ETF 지급일' },
  { href: '/dividend/calendar', label: '내 종목 배당 캘린더' },
  { href: MARKET_WEEK_GUIDE_PATH, label: '이번 주 미국 증시 일정' },
  { href: '/market/us-calendar', label: '미국 증시 캘린더' }
] as const;

const relatedNav = (current: string): string =>
  '<nav aria-label="관련 일정"><h2>관련 일정</h2><ul>' +
  RELATED.filter((link) => link.href !== current)
    .map((link) => `<li><a href="${escapeHtmlAttribute(link.href)}">${escapeHtmlText(link.label)}</a></li>`)
    .join('') +
  '</ul></nav>';

const rowsTable = (caption: string, head: readonly string[], rows: readonly ExDateRow[], tickerLabel: (row: ExDateRow) => string): string =>
  `<table><caption>${escapeHtmlText(caption)}</caption>` +
  `<thead><tr>${head.map((cell) => `<th scope="col">${escapeHtmlText(cell)}</th>`).join('')}</tr></thead><tbody>` +
  rows
    .map(
      (row) =>
        `<tr><td>${escapeHtmlText(row.view.exLabel)}</td>` +
        `<td><a href="${escapeHtmlAttribute(row.path)}">${escapeHtmlText(tickerLabel(row))}</a></td>` +
        `<td>${escapeHtmlText(row.view.amountLabel)}</td>` +
        `<td>${escapeHtmlText(row.view.payLabel)}</td>` +
        `<td>${escapeHtmlText(row.statusLabel)}</td></tr>`
    )
    .join('') +
  '</tbody></table>';

const faqHtml = (title: string, faq: Faq): string =>
  `<section id="faq"><h2>${escapeHtmlText(title)}</h2>` +
  faq.map((item) => `<h3>${escapeHtmlText(item.question)}</h3><p>${escapeHtmlText(item.answer)}</p>`).join('') +
  '</section>';

/** FAQPage 구조화 데이터 — 화면에 보이는 질문·답과 같은 문장이어야 한다(구조화 데이터 지침). */
const faqJsonLd = (faq: Faq): string =>
  jsonLdScript({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } }))
  });

export const renderExDatesDocument = (guide: ExDateGuide): DatedDocument => {
  const copy = EX_DATE_GUIDE_COPY;
  const sections = guide.sections
    .map((section) => {
      const title = copy.sectionTitle(section.key, guide);
      return (
        `<h2>${escapeHtmlText(title)}</h2>` +
        (section.rows.length > 0 ? rowsTable(title, copy.tableHead, section.rows, copy.tickerLabel) : `<p>${escapeHtmlText(copy.empty(section.key))}</p>`)
      );
    })
    .join('');
  return {
    path: DIVIDEND_EX_DATES_PATH,
    title: copy.title(guide),
    description: copy.description(guide),
    bodyHtml:
      '<article>' +
      `<h1>${escapeHtmlText(copy.heroTitle(guide))}</h1>` +
      `<p>${escapeHtmlText(copy.lede(guide))}</p>` +
      sections +
      faqHtml(copy.faqTitle, copy.faq) +
      `<p>${escapeHtmlText(copy.note(guide.generatedAt))}</p>` +
      relatedNav(DIVIDEND_EX_DATES_PATH) +
      '</article>' +
      faqJsonLd(copy.faq)
  };
};

export const renderMonthlyPayDocument = (guide: MonthlyPayGuide): DatedDocument => {
  const copy = MONTHLY_PAY_GUIDE_COPY;
  return {
    path: DIVIDEND_MONTHLY_PAY_PATH,
    title: copy.title(guide),
    description: copy.description(guide),
    bodyHtml:
      '<article>' +
      `<h1>${escapeHtmlText(copy.heroTitle)}</h1>` +
      `<p>${escapeHtmlText(copy.lede(guide))}</p>` +
      guide.sections
        .map(
          (section) =>
            `<h2>${escapeHtmlText(copy.sectionTitle(section.key))}</h2>` +
            `<p>${escapeHtmlText(copy.sectionNote(section.key))}</p>` +
            (section.rows.length > 0
              ? rowsTable(copy.tableCaption(section.key, guide), copy.tableHead, section.rows, EX_DATE_GUIDE_COPY.tickerLabel)
              : `<p>${escapeHtmlText(copy.empty(section.key))}</p>`)
        )
        .join('') +
      faqHtml(copy.faqTitle, copy.faq) +
      `<p>${escapeHtmlText(copy.note(guide.generatedAt))}</p>` +
      relatedNav(DIVIDEND_MONTHLY_PAY_PATH) +
      '</article>' +
      faqJsonLd(copy.faq)
  };
};

const PAGES: Record<string, (today: Date) => DatedDocument> = {
  'ex-dates': (today) => renderExDatesDocument(buildExDateGuide(today)),
  monthly: (today) => renderMonthlyPayDocument(buildMonthlyPayGuide(today))
};

/** 웹 표준 핸들러 — 테스트가 `handler(new Request(...))` 로 직접 부른다. `now` 는 테스트용 시계. */
export async function handler(request: Request, now: Date = new Date()): Promise<Response> {
  const { origin, searchParams } = new URL(request.url);
  const shell = await fetchShellHtml(origin);
  if (shell === null) return redirectToRoot(origin);

  const render = PAGES[searchParams.get('page') ?? ''];
  // 모르는 값은 무치환 셸 200 + no-store — rewrite 가 아는 값만 보내므로 정상 경로에는 없다(다른 핸들러와 같은 처방).
  if (!render) return htmlResponse(shell, 200, CACHE_NO_STORE);

  const doc = render(kstCalendarDate(now));
  const siteUrl = resolveSiteUrl(request.url);
  const html = applyDocumentMeta(shell, { title: withSiteTitleSuffix(doc.title), description: doc.description, canonical: `${siteUrl}${doc.path}` });
  return htmlResponse(injectIntoRoot(html, doc.bodyHtml), 200, CACHE_DATED_CONTENT);
}

/** ⚠ Vercel 이 실제로 호출하는 진입점. 어댑터를 벗기면 무응답으로 되돌아간다. */
export default toNodeHandler((request: Request) => handler(request));
