import type { LandingGoal } from '@/shared/constants/landingGoals';

export type QuickCalcProps = {
  /**
   * "시뮬레이터에서 자세히 보기"를 누른 순간 — **계측 전용**. 이동은 버튼의 `Link` 가 한다
   * (가운데 클릭·새 탭이 살아 있어야 한다 — 목표 카드와 같은 이유).
   */
  onSimulate: (goal: LandingGoal, monthly: number) => void;
};

/**
 * 결과 세 칸 — 미리 문장으로 만든 형태.
 * 🔴 계산할 수 없으면 `null` 이고, 화면은 그 칸에 빈 숫자 대신 안내 문장을 둔다.
 */
export type QuickCalcResult = {
  /** 걸리는 기간("6년 7개월"). */
  duration: string | null;
  /** 모이는 자산("약 1억 원"). */
  assetText: string | null;
  /** 그때 받는 세후 월 배당("월 28만원"). */
  dividendText: string | null;
};
