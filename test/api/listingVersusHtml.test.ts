import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handler as seoHandler } from '@/server/handlers/SeoHtml';
import { apiRequest, indexHtmlRoute, restoreApiTestEnvironment, stubFetchRoutes } from './apiHarness';

/** 비교 지면 크롤러 HTML — `seo-html` 의 `surface=versus` 로 들어와 표·FAQ·역링크를 싣는다. 모르는 쌍은 무치환 셸. */
beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://snowball.test');
  vi.stubEnv('VITE_SITE_URL', '');
});

afterEach(() => {
  restoreApiTestEnvironment();
  vi.unstubAllEnvs();
});

describe('/api/seo-html?surface=versus', () => {
  it('SCHD vs TIGER — 제목·canonical·표·FAQPage', async () => {
    stubFetchRoutes([indexHtmlRoute()]);
    const response = await seoHandler(apiRequest('/api/seo-html', { surface: 'versus', pair: 'schd-vs-458730' }));
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toMatch(/<title>SCHD vs TIGER 미국배당다우존스\(458730\)/);
    expect(html).toContain('<link rel="canonical" href="https://snowball.test/ticker/compare/schd-vs-458730" />');
    expect(html).toContain('<table>');
    expect(html).toContain('href="/ticker/schd"');
    expect(html).toContain('href="/ticker/458730"');
    expect(html).toContain('"@type":"FAQPage"');
  });

  it('모르는 쌍은 무치환 셸 + no-store', async () => {
    stubFetchRoutes([indexHtmlRoute()]);
    const response = await seoHandler(apiRequest('/api/seo-html', { surface: 'versus', pair: 'nope' }));
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('no-store');
    expect(await response.text()).not.toContain('<table>');
  });

  it('종목 페이지가 비교 지면으로 역링크를 건다', async () => {
    stubFetchRoutes([indexHtmlRoute()]);
    const response = await seoHandler(apiRequest('/api/seo-html', { surface: 'ticker', name: 'jepi' }));
    expect(await response.text()).toContain('href="/ticker/compare/jepi-vs-441640"');
  });
});
