import { describe, expect, it } from 'vitest';
import { defaultYieldFormValues, parseScenarioSimSummary, validateFormValues } from '@/shared/lib/snowball';

/**
 * zod 3 → 4 로 올리며 **의미가 바뀌면 안 되는 두 곳**을 잠근다(2026-12-16).
 * zod 4 는 ① z.number() 가 무한대를 영어 기본 메시지로 막고 ② .int() 가 안전한 정수(±2^53−1)만 받는다.
 */
describe('zod 4 이후에도 계산 폼·저장 요약의 의미는 그대로다', () => {
  it('🔴 무한대를 넣으면 zod 3 과 같은 한국어 안내가 나온다 (영어 기본 메시지가 화면에 새지 않는다)', () => {
    const result = validateFormValues({ ...defaultYieldFormValues, initialPrice: Infinity });
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('현재 주가를 입력하세요.');
    expect(result.errors.join(' ')).not.toMatch(/expected number|Invalid input/);
  });

  it('🔴 안전한 정수 범위를 넘는 금액의 저장 요약도 읽힌다 — 이미 저장된 jsonb 를 거절하지 않는다', () => {
    const huge = 2 ** 60;
    const stored = {
      version: 1,
      durationYears: 60,
      tickerCount: 1,
      initialInvestment: 100_000_000,
      monthlyContribution: 10_000_000,
      totalContribution: 7_300_000_000,
      finalAssetValue: huge,
      finalMonthlyDividend: huge,
      targetMonthlyDividend: 1_000_000,
      targetReachedInYears: 12
    };
    expect(parseScenarioSimSummary(stored)?.finalAssetValue).toBe(huge);
    expect(parseScenarioSimSummary({ ...stored, finalAssetValue: 1.5 })).toBeNull();
    expect(parseScenarioSimSummary({ ...stored, finalAssetValue: -1 })).toBeNull();
    expect(parseScenarioSimSummary({ ...stored, finalAssetValue: Infinity })).toBeNull();
  });
});
