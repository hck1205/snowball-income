// @vitest-environment node — DOM 을 쓰지 않는 순수 테스트 (기준: vitest.config.ts)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { applyRewriteQuery, reservedRewriteKeys } from '@/tools/apiBundle/rewriteQuery.mjs';

/**
 * 🔴 **rewrite 가 덮어써 지울 쿼리 키를 코드가 보내지 않는다** — 전 rewrite × 전 소스 (2026-12-14).
 *
 * 시장 온도 고장의 정체: 화면은 `/api/market-indices?surface=pulse` 를 불렀고, vercel.json rewrite 는
 * `/api/proxy?surface=market-indices` 로 보내며 **같은 이름 `surface` 를 덮어썼다.** 테스트·dev 는 초록,
 * 운영만 죽었다. 이 테스트는 그 모양을 **모든 rewrite 에 대해** 정적으로 막는다 — 코드 안의 URL 문자열
 * (따옴표·백틱) 중 rewrite 의 source 로 시작하는 것을 전부 찾아, 그 쿼리 키가 목적지 쿼리 키와 겹치면 빨개진다.
 *
 * 새 rewrite 를 더하거나 새 호출을 쓸 때 따로 등록할 것이 없다 — vercel.json 과 소스를 그대로 읽는다.
 * ⚠ 합치기 의미는 `tools/apiBundle/rewriteQuery.mjs` 하나다(dev 서버도 같은 함수를 쓴다).
 */

const ROOT = fileURLToPath(new URL('../../', import.meta.url));

type Rewrite = { source: string; destination: string };
const REWRITES: Rewrite[] = (
  JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8')) as { rewrites: Rewrite[] }
).rewrites.filter((rule) => rule.destination.includes('?'));

/** 앱·서버 코드가 사는 곳. 테스트·생성물(api/ 번들)·도구는 뺀다 — 호출부가 아니다. */
const CODE_DIRS = ['pages', 'components', 'shared', 'jotai', 'router', 'server', 'hooks', 'utils'];
const CODE_FILE = /\.(ts|tsx|mjs|js)$/;
const SKIP = /(\.test\.|\.spec\.|[\\/]node_modules[\\/]|[\\/]output[\\/])/;

const walk = (dir: string): string[] => {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return name === 'node_modules' ? [] : walk(full);
    return CODE_FILE.test(name) && !SKIP.test(full) ? [full] : [];
  });
};

const SOURCES = CODE_DIRS.flatMap((dir) => walk(join(ROOT, dir))).map((file) => ({
  file: relative(ROOT, file).replace(/\\/g, '/'),
  text: readFileSync(file, 'utf8')
}));

/** rewrite source(`/ticker/:name`)를 문자열 안에서 찾는 정규식. `:param` 은 한 경로 조각(또는 템플릿 자리)이다. */
const sourcePattern = (source: string): RegExp => {
  const body = source
    .split(/(:[A-Za-z]+)/)
    .map((part) => (part.startsWith(':') ? '(?:[^/?\'"`\\s]+|\\$\\{[^}]+\\})' : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    .join('');
  // 따옴표·백틱 바로 뒤에서 시작하고, `?` 쿼리를 달고 있는 것만 본다(쿼리 없는 호출은 겹칠 키가 없다).
  return new RegExp(`['"\`]${body}\\?([^'"\`\\s]*)`, 'g');
};

/** 템플릿 자리(`${…}`)가 섞인 쿼리에서도 키 이름만 뽑는다. */
const queryKeys = (query: string): string[] => [...query.matchAll(/(?:^|&)([A-Za-z0-9_-]+)=/g)].map((m) => m[1]);

type Hit = { file: string; source: string; keys: string[] };
const findCalls = (texts: { file: string; text: string }[]): Hit[] =>
  REWRITES.flatMap((rule) =>
    texts.flatMap(({ file, text }) => [...text.matchAll(sourcePattern(rule.source))].map((m) => ({ file, source: rule.source, keys: queryKeys(m[1]) })))
  );

const collisions = (hits: Hit[]) =>
  hits.flatMap((hit) => {
    const rule = REWRITES.find((entry) => entry.source === hit.source)!;
    const reserved = reservedRewriteKeys(rule.destination);
    const clash = hit.keys.filter((key) => reserved.includes(key));
    return clash.length ? [`${hit.file}: ${hit.source}?${clash.join('&')}= 는 rewrite(${rule.destination})가 덮어써 사라진다`] : [];
  });

describe('rewrite 쿼리 키 충돌', () => {
  it('🔴 코드가 부르는 URL 은 rewrite 목적지가 쓰는 쿼리 키를 쓰지 않는다', () => {
    expect(collisions(findCalls(SOURCES))).toEqual([]);
  });

  it('감사가 실제로 호출부를 잡는다 (스캐너가 죽으면 위 단정이 조용히 통과한다)', () => {
    const hits = findCalls(SOURCES);
    // 시장 온도 호출은 반드시 잡혀야 한다 — 이번 고장의 바로 그 자리.
    expect(hits.some((hit) => hit.source === '/api/market-indices' && hit.file === 'shared/constants/apiEndpoints/index.ts')).toBe(true);
  });

  it('고장 났던 옛 호출을 넣으면 빨개진다 (감도)', () => {
    const fixtures = [
      { file: 'fixture.ts', text: "fetch('/api/market-indices?surface=pulse')" },
      { file: 'fixture2.ts', text: 'const url = `/ticker/${slug}?name=x`' }
    ];
    const found = collisions(findCalls(fixtures));
    expect(found).toHaveLength(2);
    expect(found[0]).toContain('surface');
  });
});

describe('rewrite 쿼리 합치기 의미 (dev 서버와 공용)', () => {
  it('목적지 키가 같은 이름의 요청 키를 덮어쓴다 — Vercel 운영과 같다', () => {
    expect(applyRewriteQuery('surface=pulse', 'surface=market-indices')).toBe('surface=market-indices');
  });

  it('겹치지 않는 요청 키는 살아남는다', () => {
    expect(new URLSearchParams(applyRewriteQuery('view=pulse&x=1', 'surface=market-indices'))).toEqual(
      new URLSearchParams('view=pulse&x=1&surface=market-indices')
    );
  });

  it('dev 서버(vite.config.ts)가 이 함수로 합친다 — 손으로 다시 쓰면 운영과 갈라진다', () => {
    const config = readFileSync(join(ROOT, 'vite.config.ts'), 'utf8');
    expect(config).toMatch(/applyRewriteQuery\(requestQuery, destinationQuery\)/);
    expect(config).not.toMatch(/\[destinationQuery, requestQuery\]/);
  });
});
