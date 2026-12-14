import type { LucideIcon } from 'lucide-react';

/**
 * 하단 탭 한 칸(목적지).
 * ⚠ `import type` 이어야 한다 — 값으로 가져오면 타입 하나 때문에 아이콘 모듈이 엔트리에 실린다.
 */
export type BottomTab = {
  /** 안정 키 — 테스트·분석이 라벨이 아니라 이것으로 칸을 가리킨다. */
  id: 'home' | 'simulator' | 'ticker' | 'calendar';
  to: string;
  label: string;
  Icon: LucideIcon;
};

export type BottomTabBarProps = {
  /** "전체"가 여는 전체 메뉴 시트의 id(`aria-controls`). 공통 조상(AppHeader)이 `useId` 로 만든다. */
  menuId: string;
  /** 전체 메뉴 시트가 열려 있는가 — "전체" 칸의 `aria-expanded` 와 강조에 쓴다. */
  isMenuOpen: boolean;
  onOpenMenu: () => void;
};
