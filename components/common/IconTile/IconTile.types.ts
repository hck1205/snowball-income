import type { ReactNode } from 'react';

/**
 * 타일의 색. 전부 기존 시맨틱 토큰이다 — 새 색을 만들지 않는다(노랑·골드 금지).
 * `neutral` 은 "그 밖의" 라는 뜻(무채 면 + 보조 글자색)이다.
 */
export type IconTileTone = 'brand' | 'accent' | 'accentAlt' | 'identity' | 'neutral' | 'success' | 'warning' | 'danger';

/** sm 32px(목록 행·칩 옆) · md 44px(기본 — 카드·히어로·도구 타일) · lg 56px(빈 상태·달성). */
export type IconTileSize = 'sm' | 'md' | 'lg';

export type IconTileProps = {
  /** 아이콘(lucide 등). 타일이 `aria-hidden` 으로 감싸므로 의미를 싣지 마라 — 라벨은 항상 옆에 글자로 둔다. */
  children: ReactNode;
  tone?: IconTileTone;
  size?: IconTileSize;
  className?: string;
};
