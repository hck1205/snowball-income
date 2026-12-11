/*
  ⚠ 다른 서버 핸들러와 같은 규약: 모듈 스코프에서 `import.meta.env` 를 읽는 코드를 끌고 오지 않는다.
  `@/shared/lib/og` 는 순수 문자열 + process.env, 지면 모델들은 커밋된 데이터 + 순수 함수다.
*/
import { fetchPublicPostFeed, resolveSiteUrl, type PublicPostFeedItem } from '@/shared/lib/og';
import { isPostIndexable } from '@/shared/constants/community';
import { DIVIDEND_SCHEDULE } from '@/shared/constants/dividendSchedule';
import { MARKET_CALENDAR } from '@/shared/constants/marketCalendar';
import {
  DIVIDEND_EX_DATES_PATH,
  DIVIDEND_MONTHLY_PAY_PATH,
  MARKET_FOMC_GUIDE_PATH,
  MARKET_WEEK_GUIDE_PATH,
  featuredHolidayGuideYear,
  marketHolidayGuidePath
} from '@/shared/constants/routes';
import { SITE_NAME } from '@/shared/constants/site';
import { EX_DATE_GUIDE_COPY, MONTHLY_PAY_GUIDE_COPY, buildExDateGuide, buildMonthlyPayGuide, kstCalendarDate } from '@/shared/lib/dividendDates';
import { buildFomcGuidePage } from '@/shared/lib/marketGuide';
import { toNodeHandler } from '@/shared/lib/server';
/* 🔴 배럴이 아니라 `copy` 폴더만 — 배럴은 React 페이지를 끌어온다(DividendListHtml 과 같은 이유). */
import { MARKET_GUIDE_COPY } from '@/pages/MarketGuide/copy';

/**
 * `/rss.xml` → `/api/seo-html?surface=rss` — **RSS 2.0 피드**(2026-12-11).
 *
 * ## 왜 있나
 * 네이버 서치어드바이저는 RSS 를 한 번 등록해 두면 새 글·갱신된 지면을 스스로 수집한다. 사이트맵이 "무엇이 있나"라면
 * RSS 는 **"무엇이 바뀌었나"** 다. 수집 요청을 사람이 매번 누르지 않게 하는 것이 목적이다.
 *
 * ## 무엇을 싣나
 * - 날짜에 매인 지면(배당락일 · 월배당 · 이번 주 일정 · FOMC · 휴장일) — `pubDate` 는 **그 지면의 데이터가 갱신된 날**
 *   (배당 공시 · 증시 캘린더의 `generatedAt`). 데이터가 안 바뀌었는데 날짜만 올리면 피드가 신뢰를 잃는다.
 * - 최근 공개 글 — 사이트맵과 같은 색인 규칙(`isPostIndexable`).
 *
 * ## 실패
 * 글 조회가 실패하면 **지면 항목만으로** 200 을 낸다(피드가 5xx 면 수집기가 재시도 간격을 늘린다). 그때는 캐시를 짧게.
 */
const CACHE_FEED = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400';
const CACHE_FEED_DEGRADED = 'public, max-age=0, s-maxage=300';

export type RssItem = {
  readonly title: string;
  /** 사이트 기준 경로(`/dividend/ex-dates`). */
  readonly path: string;
  readonly description: string;
  readonly pubDate: Date | null;
};

const escapeXml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** `YYYY-MM-DD`(한국 날짜) → 그날 0시 KST. 모양이 다르면 null — 틀린 날짜보다 없는 편이 낫다. */
const kstDayStart = (day: string | null): Date | null => {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = new Date(`${day}T00:00:00+09:00`);
  return Number.isNaN(date.getTime()) ? null : date;
};

const parseDate = (value: string): Date | null => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** 날짜에 매인 지면 — 화면·크롤러 HTML 과 같은 제목·설명 정본에서 온다. */
export const pageItems = (now: Date): RssItem[] => {
  const today = kstCalendarDate(now);
  const dividendDay = kstDayStart(DIVIDEND_SCHEDULE.generatedAt);
  const calendarDay = kstDayStart(MARKET_CALENDAR.generatedAt);
  const exDates = buildExDateGuide(today);
  const monthly = buildMonthlyPayGuide(today);
  const fomcYears = buildFomcGuidePage(today).years;
  const holidayYear = featuredHolidayGuideYear(today);
  const guide = MARKET_GUIDE_COPY;
  return [
    { title: EX_DATE_GUIDE_COPY.title(exDates), path: DIVIDEND_EX_DATES_PATH, description: EX_DATE_GUIDE_COPY.description(exDates), pubDate: dividendDay },
    { title: MONTHLY_PAY_GUIDE_COPY.title(monthly), path: DIVIDEND_MONTHLY_PAY_PATH, description: MONTHLY_PAY_GUIDE_COPY.description(monthly), pubDate: dividendDay },
    { title: guide.week.title, path: MARKET_WEEK_GUIDE_PATH, description: guide.week.description, pubDate: calendarDay },
    { title: guide.fomc.title(fomcYears), path: MARKET_FOMC_GUIDE_PATH, description: guide.fomc.description(fomcYears), pubDate: calendarDay },
    { title: guide.holidays.title(holidayYear), path: marketHolidayGuidePath(holidayYear), description: guide.holidays.description(holidayYear), pubDate: calendarDay }
  ];
};

export const postItems = (posts: readonly PublicPostFeedItem[]): RssItem[] =>
  posts
    .filter((post) => isPostIndexable(post.userId))
    .map((post) => ({
      title: post.title,
      path: `/community/${post.kind}/${post.id}`,
      description: post.description ?? post.title,
      pubDate: parseDate(post.updatedAt)
    }));

const itemXml = (siteUrl: string, item: RssItem): string => {
  const link = escapeXml(`${siteUrl}${item.path}`);
  return [
    '    <item>',
    `      <title>${escapeXml(item.title)}</title>`,
    `      <link>${link}</link>`,
    `      <guid isPermaLink="true">${link}</guid>`,
    `      <description>${escapeXml(item.description)}</description>`,
    ...(item.pubDate ? [`      <pubDate>${item.pubDate.toUTCString()}</pubDate>`] : []),
    '    </item>'
  ].join('\n');
};

/** 최신순(날짜 없는 항목은 맨 뒤). `lastBuildDate` 는 가장 최근 항목의 날짜 — 요청 시각이 아니다. */
export const buildRssFeed = (siteUrl: string, items: readonly RssItem[]): string => {
  const sorted = [...items].sort((a, b) => (b.pubDate?.getTime() ?? 0) - (a.pubDate?.getTime() ?? 0));
  const latest = sorted.find((item) => item.pubDate)?.pubDate ?? null;
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(`${siteUrl}/`)}</link>
    <description>${escapeXml('미국 배당주·ETF 배당락일과 지급일, 미국 증시 일정, 배당 재투자 계산기')}</description>
    <language>ko</language>
${latest ? `    <lastBuildDate>${latest.toUTCString()}</lastBuildDate>\n` : ''}    <atom:link href="${escapeXml(`${siteUrl}/rss.xml`)}" rel="self" type="application/rss+xml" />
${sorted.map((item) => itemXml(siteUrl, item)).join('\n')}
  </channel>
</rss>
`;
};

/** 웹 표준 핸들러 — 테스트가 직접 부른다. `now` 는 테스트용 시계. */
export async function handler(request: Request, now: Date = new Date()): Promise<Response> {
  const siteUrl = resolveSiteUrl(request.url);
  const posts = await fetchPublicPostFeed();
  const items = [...pageItems(now), ...postItems(posts ?? [])];
  return new Response(buildRssFeed(siteUrl, items), {
    status: 200,
    headers: {
      'content-type': 'application/rss+xml; charset=utf-8',
      'cache-control': posts === null ? CACHE_FEED_DEGRADED : CACHE_FEED
    }
  });
}

/** ⚠ Vercel 이 실제로 호출하는 진입점(seo-html 이 배선한다). */
export default toNodeHandler((request: Request) => handler(request));
