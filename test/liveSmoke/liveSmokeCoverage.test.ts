// @vitest-environment node — DOM 을 쓰지 않는 순수 테스트 (기준: vitest.config.ts)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { APP_ONLY_PATHS, STATIC_CHECKS } from '@/scripts/liveSmoke';

/**
 * 🔴 운영 상시 점검이 **모든 기능**을 덮는가 — 기능이 늘어도 점검이 낡아 구멍이 되지 않게 (2026-12-14).
 *
 * 공개 지면은 실행기가 운영 사이트맵에서 그때그때 읽으니 따로 셀 것이 없다. 여기서 지키는 것은 그 밖의 둘이다:
 *  1. 앱 코드가 부르는 `/api/<이름>` 은 전부 고정 점검(STATIC_CHECKS)에 있다 — 새 API 를 붙이면 여기가 먼저 빨개진다.
 *  2. 라우터의 고정 경로는 사이트맵(vite.config ROUTES)이나 앱 전용 목록(APP_ONLY_PATHS) 중 한 곳에 있다.
 */
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

/** 주석 속 언급은 호출이 아니다 — 블록 주석과 `//` 로 시작하는 줄을 걷어 낸다(문자열 속 https:// 는 건드리지 않는다). */
const stripComments = (text: string) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !/^\s*\/\//.test(line))
    .join('\n');

const walk = (dir: string): string[] => {
  let entries: string[];
  try {
    entries = readdirSync(join(ROOT, dir));
  } catch {
    return [];
  }
  return entries.flatMap((name) => {
    const rel = `${dir}/${name}`;
    if (statSync(join(ROOT, rel)).isDirectory()) return name === 'node_modules' ? [] : walk(rel);
    return /\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) ? [rel] : [];
  });
};

/** HTML 지면용 함수(크롤러 rewrite 뒤)와 예약 실행 전용 함수 — 사이트맵 점검·크론이 덮으므로 고정 점검 대상이 아니다. */
const COVERED_ELSEWHERE = new Set(['seo-html', 'post-html', 'post-list', 'share-html', 'sitemap', 'wake', 'proxy', 'oauth-session']);

/** vite.config 의 사이트맵 경로 — 리터럴(`{ path: '/x'`)과 상수(`{ path: TICKER_HUB_PATH`)를 둘 다 푼다. */
const sitemapPaths = (): Set<string> => {
  const config = read('vite.config.ts');
  const constants = new Map([...config.matchAll(/const ([A-Z_]+) = '(\/[^']*)'/g)].map((match) => [match[1], match[2]] as const));
  const literal = [...config.matchAll(/\{ path: '(\/[^']*)'/g)].map((match) => match[1]);
  const named = [...config.matchAll(/\{ path: ([A-Z_]+)\b/g)].map((match) => constants.get(match[1])).filter((path): path is string => !!path);
  return new Set([...literal, ...named]);
};

const apiName = (path: string) => /^\/api\/([a-z-]+)/.exec(path)?.[1];

describe('운영 상시 점검의 범위', () => {
  it('🔴 앱 코드가 부르는 /api/* 는 전부 고정 점검에 있다', () => {
    const called = new Set(
      ['pages', 'components', 'shared', 'jotai', 'router', 'hooks']
        .flatMap(walk)
        .flatMap((file) => [...stripComments(read(file)).matchAll(/['"`]\/api\/([a-z-]+)/g)].map((match) => match[1]))
    );
    const checked = new Set(STATIC_CHECKS.map((check) => apiName(check.path)).filter(Boolean));
    const missing = [...called].filter((name) => !checked.has(name) && !COVERED_ELSEWHERE.has(name));
    expect(missing).toEqual([]);
    // 스캐너가 죽으면 위 단정이 조용히 통과한다 — 확실히 있는 호출이 잡히는지 본다.
    expect(called.has('fx') && called.has('market-indices')).toBe(true);
  });

  it('🔴 라우터의 고정 경로는 사이트맵이나 앱 전용 목록에 있다', () => {
    const routes = stripComments(read('router/routes.tsx'));
    const sitemap = sitemapPaths();
    const absolute = [...routes.matchAll(/path: '(\/[^']*)'/g)].map((match) => match[1]);
    // /community 아래 상대 경로(path: 'board/write')는 접두사를 붙여 절대 경로로 본다.
    const community = [...routes.matchAll(/path: '([a-z][^']*)'/g)].map((match) => `/community/${match[1]}`);
    const fixed = [...absolute, ...community].filter((path) => !path.includes(':') && !path.includes('*') && !/\/edit$/.test(path));
    const appOnly = new Set(APP_ONLY_PATHS);
    expect(fixed.filter((path) => !sitemap.has(path) && !appOnly.has(path))).toEqual([]);
    expect(fixed.length).toBeGreaterThan(10);
  });

  it('앱 전용 목록에 사이트맵 경로를 겹쳐 적지 않는다 (같은 화면을 두 번 세지 않게)', () => {
    const sitemap = sitemapPaths();
    expect(APP_ONLY_PATHS.filter((path) => sitemap.has(path))).toEqual([]);
  });
});
