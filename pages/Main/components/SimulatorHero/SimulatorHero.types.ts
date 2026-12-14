export type SimulatorHeroProps = {
  /** 설정 드로어 패널의 id — 히어로 액션 버튼이 `aria-controls` 로 맺는다. */
  drawerId: string;
  isSettingsOpen: boolean;
  onOpenSettings: () => void;
  /**
   * "투자 설정" 버튼을 그릴지(기본 true). PC 2단에서는 조건 패널이 왼쪽에 상시 서 있어 `false` 로 넘긴다
   * (2026-12-14 개편). 공유·캡처는 이 값과 무관하게 늘 선다.
   */
  showSettingsEntry?: boolean;
};
