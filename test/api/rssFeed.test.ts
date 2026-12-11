import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildRssFeed, handler } from '@/server/handlers/RssFeed';
import { handler as seoHandler } from '@/server/handlers/SeoHtml';

/**
 * `/rss.xml`(2026-12-11) — 네이버 서치어드바이저에 등록하는 RSS 2.0 피드. 잠그는 것:
 * - 날짜에 매인 지면 다섯과 최근 공개 글을 싣는다. 글은 사이트맵과 같은 규칙(portfolio·board, is_public).
 * - 글 조회가 실패해도 지면 항목으로 200(짧은 캐시).
 * - 제목·설명의 `&`·`<` 를 XML 이스케이프한다.
 * - `seo-html` 의 `surface=rss` 로 들어온다.
 */
const SUPABASE_URL = 'https://project.supabase.test';
const uuid = (n: number): string => `0000000${n}-1111-2222-3333-444444444444`;

const stubRest = (rows: unknown, ok = true) => {
  const stub = vi.fn(async (_input?: unknown) => new Response(JSON.stringify(rows), { status: ok ? 200 : 500, headers: { 'content-type': 'application/json' } }));
  vi.stubGlobal('fetch', stub);
  return stub;
};

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', SUPABASE_URL);
  vi.stubEnv('SUPABASE_ANON_KEY', 'anon-key');
  vi.stubEnv('SITE_URL', 'https://snowball.test');
  vi.stubEnv('VITE_SITE_URL', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('/rss.xml', () => {
  it('지면 다섯 + 공개 글을 RSS 2.0 으로 낸다', async () => {
    const stub = stubRest([
      { id: uuid(1), kind: 'board', title: 'SCHD & JEPI 비교', description: null, updated_at: '2026-12-10T03:00:00Z', user_id: null },
      { id: uuid(2), kind: 'fire', title: '영상 글', description: null, updated_at: '2026-12-10T03:00:00Z', user_id: null }
    ]);
    const response = await handler(new Request('https://x.test/api/seo-html?surface=rss'), new Date('2026-12-11T01:00:00Z'));
    const xml = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/rss+xml');
    expect(xml).toContain('<rss version="2.0"');
    for (const path of ['/dividend/ex-dates', '/dividend/monthly', '/market/this-week', '/market/fomc', '/market/us-holidays/2027']) {
      expect(xml).toContain(`<link>https://snowball.test${path}</link>`);
    }
    expect(xml).toContain(`<link>https://snowball.test/community/board/${uuid(1)}</link>`);
    expect(xml).toContain('<title>SCHD &amp; JEPI 비교</title>');
    expect(xml).not.toContain(uuid(2));
    expect(xml).toContain('<title>12월 배당락일 2026');

    const requested = String(stub.mock.calls[0]?.[0]);
    expect(requested).toContain('is_public=eq.true');
  });

  it('글 조회가 실패해도 지면 항목으로 200 — 캐시는 짧게', async () => {
    stubRest([], false);
    const response = await handler(new Request('https://x.test/api/seo-html?surface=rss'));
    const xml = await response.text();
    expect(response.status).toBe(200);
    expect(xml).toContain('/dividend/ex-dates');
    expect(response.headers.get('cache-control')).toContain('s-maxage=300');
  });

  it('최신순 — 날짜 없는 항목은 맨 뒤, lastBuildDate 는 가장 최근 항목', () => {
    const xml = buildRssFeed('https://s.test', [
      { title: 'A', path: '/a', description: 'a', pubDate: null },
      { title: 'B', path: '/b', description: 'b', pubDate: new Date('2026-12-01T00:00:00Z') },
      { title: 'C', path: '/c', description: 'c', pubDate: new Date('2026-12-09T00:00:00Z') }
    ]);
    expect(xml.indexOf('<title>C</title>')).toBeLessThan(xml.indexOf('<title>B</title>'));
    expect(xml.indexOf('<title>B</title>')).toBeLessThan(xml.indexOf('<title>A</title>'));
    expect(xml).toContain('<lastBuildDate>Wed, 09 Dec 2026 00:00:00 GMT</lastBuildDate>');
  });

  it('seo-html 진입점(surface=rss)으로 들어온다', async () => {
    stubRest([]);
    const response = await seoHandler(new Request('https://x.test/api/seo-html?surface=rss'));
    expect(response.headers.get('content-type')).toContain('application/rss+xml');
  });
});
