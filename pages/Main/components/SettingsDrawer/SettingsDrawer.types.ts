export type SettingsDrawerProps = {
  /** 드로어 패널 id — 여는 버튼들의 `aria-controls` 와 짝. */
  drawerId: string;
  isOpen: boolean;
  onClose: () => void;
  /** 하이드레이션 완료 신호(우패널 게이트용). 좌패널이 트리거를 소유한다. */
  onHydratedChange: (isHydrated: boolean) => void;
  onRegisterRetryCloudSave: (fn: (() => void) | null) => void;
  onRegisterResumeConflict: (fn: (() => void) | null) => void;
  /**
   * 설정 본문(`MainLeftPanel`)을 드로어 **대신** 그릴 자리(2026-12-14 개편 — PC 2단의 왼쪽 패널).
   *
   * 주면 본문이 그 요소 안에 서고 드로어는 열리지 않는다. 없으면(`null`·미전달) 지금처럼 드로어 안이다.
   * 🔴 어느 쪽이든 **같은 한 벌의 본문**이 자리만 옮긴다 — 본문은 하이드레이션·자동저장의 소유자라
   *    두 벌을 마운트하면 저장이 두 번 돈다(파일 머리말).
   */
  inlineTarget?: HTMLElement | null;
};
