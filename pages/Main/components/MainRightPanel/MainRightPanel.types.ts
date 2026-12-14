export type MainRightPanelProps = {
  /**
   * 설정 패널의 id. 조건 스트립의 "조건 수정"·하단 요약 바의 "조건 바꾸기" 버튼이 `aria-controls` 로 맺는다 —
   * 버튼과 패널이 다른 서브트리라 공통 조상(`Main.view`)의 `useId` 값을 받아 내려온다.
   * PC 2단에서는 왼쪽 조건 패널의 id, 1단에서는 설정 드로어의 id 다.
   */
  configDrawerId: string;
  /** 설정이 지금 보이는가(PC = 늘 참, 1단 = 드로어 열림). 위 버튼들의 `aria-expanded`. 없으면 드로어 열림 상태를 쓴다. */
  isSettingsVisible?: boolean;
  /**
   * PC 2단(981px 이상)인가. 참이면 하단 요약 바를 그리지 않고, 빈 상태의 ③단계가 "왼쪽 패널" 안내로 바뀐다.
   * 기본 false(1단) — 격리 렌더 테스트는 예전 드로어 배치 그대로다.
   */
  isSplitLayout?: boolean;
};
