import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LISTING_VERSUS_SLUGS, VERSUS_UNKNOWN_TEXT, findListingVersusPage, listingVersusLinksFor } from '@/shared/lib/listingVersus';

/**
 * 미국 상장 vs 국내 상장 비교 지면 — 잠그는 것: 쌍마다 두 열이 소개 페이지로 이어진다, 표에 지어낸 값이 없다
 * (빈 값은 `자료 없음` 하나로만), 사이트맵·rewrite 가 정본 slug 목록과 어긋나지 않는다, 종목 페이지가 역링크를 건다.
 */
const ROOT = resolve(__dirname, '../..');

describe('listingVersus', () => {
  it.each(LISTING_VERSUS_SLUGS)('%s — 두 열 모두 소개 페이지가 있고 표가 채워진다', (slug) => {
    const page = findListingVersusPage(slug);
    expect(page).not.toBeNull();
    if (!page) return;
    expect(page.path).toBe(`/ticker/compare/${slug}`);
    for (const column of page.columns) expect(column.href).toMatch(/^\/ticker\/[a-z0-9]+$/);
    // 숫자 행(총보수·상장 연도·분배율·현재가)은 출처가 있어 비면 안 된다.
    for (const label of ['총보수', '상장 연도', '분배율(세전)', '현재가']) {
      const row = page.rows.find((candidate) => candidate.label === label);
      expect(row?.us).not.toBe(VERSUS_UNKNOWN_TEXT);
      expect(row?.kr).not.toBe(VERSUS_UNKNOWN_TEXT);
    }
    expect(page.rows.find((row) => row.label === '현재가')?.kr).toMatch(/원$/);
    expect(page.rows.find((row) => row.label === '현재가')?.us).toMatch(/^\$/);
    expect(JSON.stringify(page)).not.toContain('{{');
    expect(page.faq.length).toBeGreaterThanOrEqual(4);
  });

  it('JEPI 는 액티브라 기초지수를 지어내지 않는다', () => {
    const page = findListingVersusPage('jepi-vs-441640');
    expect(page?.rows.find((row) => row.label === '기초지수')?.us).toBe(VERSUS_UNKNOWN_TEXT);
  });

  it('모르는 쌍은 null, 대소문자는 접는다', () => {
    expect(findListingVersusPage('voo-vs-360750')).toBeNull();
    expect(findListingVersusPage('SCHD-vs-458730')?.slug).toBe('schd-vs-458730');
  });

  it('쌍에 든 종목만 역링크를 받는다', () => {
    expect(listingVersusLinksFor('SCHD').map((link) => link.href)).toEqual(['/ticker/compare/schd-vs-458730']);
    expect(listingVersusLinksFor('441640.KS').map((link) => link.href)).toEqual(['/ticker/compare/jepi-vs-441640']);
    expect(listingVersusLinksFor('VOO')).toEqual([]);
  });

  it('사이트맵(vite.config) 과 rewrite(vercel.json) 가 slug 목록과 어긋나지 않는다', () => {
    const viteConfig = readFileSync(resolve(ROOT, 'vite.config.ts'), 'utf8');
    const listed = [...viteConfig.matchAll(/path: '\/ticker\/compare\/([a-z0-9-]+)'/g)].map((match) => match[1]);
    expect(listed.sort()).toEqual([...LISTING_VERSUS_SLUGS].sort());
    const vercel = readFileSync(resolve(ROOT, 'vercel.json'), 'utf8');
    expect(vercel).toContain('"source": "/ticker/compare/:pair", "destination": "/api/seo-html?surface=versus&pair=:pair"');
  });
});
