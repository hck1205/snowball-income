import type { IconTileProps } from './IconTile.types';
import { IconTileRoot } from './IconTile.styled';

/**
 * 아이콘 타일 — 둥근 사각 틴트 면 + 아이콘(2026-12-13 개편, docs/redesign/BRIEF.md §2).
 *
 * 도구·카테고리를 색으로 구분하는 자리다. 🔴 **색 단독 채널 금지** — 타일은 장식(`aria-hidden`)이고
 * 그 옆에 라벨이 항상 글자로 있어야 한다. 숫자·금액 옆에 색을 입히는 용도로 쓰지 마라(DESIGN.md §1).
 */
export default function IconTile({ children, tone = 'brand', size = 'md', className }: IconTileProps) {
  return (
    <IconTileRoot $tone={tone} $size={size} className={className} aria-hidden="true">
      {children}
    </IconTileRoot>
  );
}
