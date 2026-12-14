import type { ReactNode } from 'react';

export type NavDrawerProps = {
  /** 여는 버튼("전체" 탭)의 `aria-controls` 와 짝을 맺는 id. 공통 조상(AppHeader)이 `useId` 로 만들어 내린다. */
  id: string;
  isOpen: boolean;
  onClose: () => void;
  /**
   * 시트 맨 위 계정 줄에 설 것 — 로그인/프로필과 밝기 토글.
   *
   * 슬롯으로 받는 이유: 로그인(`AuthControl`)은 커뮤니티 배럴·세션 Provider 에 묶여 있어 이 컴포넌트가
   * 직접 import 하면 "커뮤니티가 꺼진 배포에서는 그리지 않는다"는 게이트를 여기서 한 번 더 복제해야 한다.
   * 그 판단은 이미 `AppHeader` 가 하고 있다.
   */
  account?: ReactNode;
};
