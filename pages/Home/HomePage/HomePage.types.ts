import type { LandingGoal } from '@/shared/constants/landingGoals';
import type { HighlightSlotId } from '../components';

export type HomeViewModel = {
  /** 저장된 작업이 있는가. 있을 때만 "이어서 계산하기" 카드를 그린다(히어로 바로 아래). */
  hasStoredWorkspace: boolean;
};

export type HomePageViewProps = {
  viewModel: HomeViewModel;
  /** 목표 선택 — **계측 전용**. 이동은 카드의 `Link` 가 한다. */
  onSelectGoal: (goal: LandingGoal) => void;
  /** 히어로 바로 계산의 "시뮬레이터에서 자세히 보기" — 계측 전용(이동은 `Link`). */
  onQuickCalc: (goal: LandingGoal, monthly: number) => void;
  /** 성향 테스트 — 같은 이유로 계측 전용이다. */
  onQuiz: () => void;
  /** 출구("천천히 둘러보기") — 같은 이유로 계측 전용이다. */
  onBrowse: () => void;
  onResume: () => void;
  /** 도구 바로가기 타일 — 계측 전용(이동은 `Link`). 인자는 목적지 경로. */
  onSelectTool?: (to: string) => void;
  /** 커뮤니티 대표 글 칸 클릭 — 계측 전용(이동은 카드의 Link). */
  onSelectCommunity?: (slot: HighlightSlotId) => void;
};
