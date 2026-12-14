export type SettingsAsideProps = {
  /** 패널 id — PC 에서 "조건 수정" 버튼의 `aria-controls` 가 이 패널을 가리킨다(드로어 대신). */
  id: string;
  /** 설정 본문이 옮겨와 붙을 자리를 부모에게 알린다(콜백 ref). 언마운트 때 `null` 이 온다. */
  onBodyElement: (element: HTMLDivElement | null) => void;
  /** 패널 자체를 부모에게 알린다 — "조건 수정"을 누르면 부모가 여기로 포커스를 옮긴다. */
  onPanelElement?: (element: HTMLElement | null) => void;
};
