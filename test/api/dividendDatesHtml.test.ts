import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handler } from '@/server/handlers/DividendDatesHtml';
import { handler as seoHandler } from '@/server/handlers/SeoHtml';
import { apiRequest, indexHtmlRoute, restoreApiTestEnvironment, stubFetchRoutes } from './apiHarness';

/**
 * 배당 날짜 지면(`/dividend/ex-dates` · `/dividend/monthly`)의 크롤러 HTML — 요청 시점(한국 시각)에 그린다.
 * 잠그는 것: 제목의 달이 **요청한 날의 한국 달**이다(빌드 시각이 아니다), 표·FAQ 가 본문에 있다,
 * `seo-html` 의 `surface=dividend-dates` 로 들어온다, 모르는 page 는 무치환 셸 + no-store.
 */
beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://snowball.test');
  vi.stubEnv('VITE_SITE_URL', '');
});

afterEach(() => {
  restoreApiTestEnvironment();
  vi.unstubAllEnvs();
});

describe('/api/seo-html?surface=dividend-dates', () => {
  it('배당락일 — 한국 시각 1월 1일 새벽(UTC 12월 31일)이면 1월 지면', async () => {
    stubFetchRoutes([indexHtmlRoute()]);
    const response = await handler(apiRequest('/api/seo-html', { surface: 'dividend-dates', page: 'ex-dates' }), new Date('2026-12-31T16:30:00Z'));
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toMatch(/<title>1월 배당락일 2027/);
    expect(html).toContain('<link rel="canonical" href="https://snowball.test/dividend/ex-dates" />');
    expect(html).toContain('"@type":"FAQPage"');
    expect(response.headers.get('cache-control')).toContain('s-maxage=3600');
  });

  it('월배당 — seo-html 진입점으로 들어와 표를 싣는다', async () => {
    stubFetchRoutes([indexHtmlRoute()]);
    const response = await seoHandler(apiRequest('/api/seo-html', { surface: 'dividend-dates', page: 'monthly' }));
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toMatch(/<title>월배당 ETF 지급일 \d{4}/);
    expect(html).toContain('<table>');
    expect(html).toContain('href="/ticker/jepi"');
  });

  it('모르는 page 는 무치환 셸 + no-store', async () => {
    stubFetchRoutes([indexHtmlRoute()]);
    const response = await handler(apiRequest('/api/seo-html', { surface: 'dividend-dates', page: 'nope' }));
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });
});
