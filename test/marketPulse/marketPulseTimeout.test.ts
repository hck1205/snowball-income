// @vitest-environment node — DOM 을 쓰지 않는 순수 테스트 (기준: vitest.config.ts)
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FRED_TIMEOUT_MS } from '@/server/handlers/MarketPulse';

/**
 * 시장 온도의 상류 대기 시간 ↔ 함수 최대 실행 시간 (2026-12-14).
 *
 * FRED 는 9~14초 걸리는데 8초로 끊어 운영에서 FRED 지표 다섯이 늘 비어 있었다(운영 상시 점검이 첫 실행에서 발견).
 * 반대로 대기를 함수 한도보다 길게 잡으면 Vercel 이 먼저 함수를 끊어 **응답 전체**가 죽는다. 그 사이에 있어야 한다.
 */
const PROXY_MAX_DURATION_S = (
  JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8')) as {
    functions?: Record<string, { maxDuration?: number }>;
  }
).functions?.['api/proxy.js']?.maxDuration;

/** 실측 최대치(2026-12-14, 연속 호출 시 13.8초)에 여유를 둔 하한. */
const FRED_OBSERVED_WORST_MS = 14_000;

describe('시장 온도 상류 대기 시간', () => {
  it('FRED 대기는 실측 최악보다 길다 — 짧으면 지표가 늘 "상류 응답 지연"으로 빈다', () => {
    expect(FRED_TIMEOUT_MS).toBeGreaterThan(FRED_OBSERVED_WORST_MS);
  });

  it('🔴 시장 온도를 태우는 함수(api/proxy.js)는 최대 실행 시간을 명시하고, FRED 대기가 그 안에 들어간다', () => {
    expect(PROXY_MAX_DURATION_S).toBeDefined();
    // 응답 조립·직렬화 여유로 5초를 남긴다.
    expect(FRED_TIMEOUT_MS + 5_000).toBeLessThanOrEqual((PROXY_MAX_DURATION_S ?? 0) * 1000);
  });
});
