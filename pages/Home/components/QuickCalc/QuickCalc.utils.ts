import {
  LANDING_GOAL_ASSUMPTIONS,
  LANDING_GOALS,
  findLandingGoal,
  type LandingGoal
} from '@/shared/constants/landingGoals';
import {
  formatMonths,
  monthlyDividendForPrincipal,
  monthsToReachAmount,
  principalForMonthlyDividend
} from '@/shared/lib/goalPlan';
import { formatEok, formatManwon } from '../../utils';
import type { QuickCalcResult } from './QuickCalc.types';

/**
 * 히어로 바로 계산의 **순수 함수**들.
 *
 * ## 🔴 새 계산식이 없다
 * 셋 다 목표 카드(`GoalPicker.utils`)가 이미 쓰던 `shared/lib/goalPlan` 의 함수다 —
 *  · 배당 목표의 필요 원금 = `principalForMonthlyDividend`(카드의 "필요한 원금 약 3.5억 원")
 *  · 그 자산까지 걸리는 기간 = `monthsToReachAmount`(카드의 "월 100만원씩 6년 7개월")
 *  · 그 자산이 내는 세후 월 배당 = `monthlyDividendForPrincipal`(위 첫 함수의 정확한 역함수)
 * 가정도 카드와 같은 `LANDING_GOAL_ASSUMPTIONS` 다. 그래서 같은 목표·같은 월 적립금이면 히어로와
 * 카드가 **반드시 같은 숫자**를 말한다(test/home 이 잠근다).
 *
 * ⚠ "월 적립금 + 기간 → 예상 자산"(미래가치)을 내는 함수는 `goalPlan` 에 없다. 그래서 히어로의 두 번째
 *   입력은 기간이 아니라 **목표**다 — 화면의 질문("얼마를 모으고 싶으세요?")과도 그 편이 맞는다.
 *   계산 엔진(`shared/lib/snowball`)은 끌어오지 않는다(첫 화면 번들에 시뮬레이션이 통째로 실린다).
 */

/** 처음 고른 목표. 가장 작은 자산 목표 — 기간이 가장 짧아 "해 볼 만하다"가 먼저 읽힌다. */
export const QUICK_CALC_DEFAULT_GOAL: LandingGoal = findLandingGoal('asset-100m') ?? LANDING_GOALS[0];

/** 빠른 선택 금액 — 목표 카드가 미리 보여 주는 세 단계와 같다. */
export const QUICK_CALC_MONTHLY_PRESETS: readonly number[] = LANDING_GOAL_ASSUMPTIONS.monthlyContributions;

/** 처음 값 = 세 단계의 가운데(목표 카드가 기준으로 삼는 값과 같다 — 카드와 히어로가 같은 숫자로 시작한다). */
export const QUICK_CALC_DEFAULT_MONTHLY: number =
  QUICK_CALC_MONTHLY_PRESETS[Math.floor(QUICK_CALC_MONTHLY_PRESETS.length / 2)];

/** 스텝퍼 한 칸과 범위(원). 퇴근길 엄지로 맞출 수 있는 폭이다. */
export const QUICK_CALC_MONTHLY_STEP = 100_000;
export const QUICK_CALC_MONTHLY_MIN = 100_000;
export const QUICK_CALC_MONTHLY_MAX = 10_000_000;

/** 범위 안으로 넣고 한 칸 단위로 맞춘다. */
export const clampMonthly = (won: number): number => {
  const snapped = Math.round(won / QUICK_CALC_MONTHLY_STEP) * QUICK_CALC_MONTHLY_STEP;
  return Math.min(QUICK_CALC_MONTHLY_MAX, Math.max(QUICK_CALC_MONTHLY_MIN, snapped));
};

/** 스텝퍼 한 칸 이동. */
export const stepMonthly = (won: number, direction: 1 | -1): number => clampMonthly(won + direction * QUICK_CALC_MONTHLY_STEP);

/**
 * 목표 + 매달 넣을 돈 → 화면이 그릴 결과.
 *
 * 자산 목표는 목표 금액이 곧 모이는 자산이고, 배당 목표는 그 배당을 내는 데 필요한 원금이 모이는 자산이다.
 * 둘 다 **같은 세 칸**(기간 · 모이는 자산 · 그때 월 배당)으로 답한다 — 목표 종류마다 결과 모양이 바뀌면
 * 칩을 바꿀 때마다 눈이 다시 자리를 찾아야 한다.
 */
export const buildQuickCalcResult = (goal: LandingGoal, monthly: number): QuickCalcResult => {
  const { annualReturnRate, dividendYield, taxRate } = LANDING_GOAL_ASSUMPTIONS;

  const asset =
    goal.kind === 'asset'
      ? goal.amount
      : principalForMonthlyDividend({ monthlyDividend: goal.amount, dividendYield, taxRate });
  if (asset === null) return { duration: null, assetText: null, dividendText: null };

  const months = monthsToReachAmount({ target: asset, monthlyContribution: monthly, annualReturnRate });
  const dividend = monthlyDividendForPrincipal({ principal: asset, dividendYield, taxRate });

  return {
    duration: months === null ? null : formatMonths(months),
    assetText: `약 ${formatEok(asset)}`,
    dividendText: dividend === null ? null : formatManwon(dividend)
  };
};
