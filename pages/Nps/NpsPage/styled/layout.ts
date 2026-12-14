import styled from '@emotion/styled';
import { CARD_RADIUS, TOUCH_TARGET, cardElevation, color, font, radius, space } from '@/shared/styles';
/* ── 2026-12-14 개편: 섹션 = SectionHeader(아이콘 타일) + 카드 ───────────────── */

/** 섹션 한 덩어리 — 머리는 공용 SectionHeader, 아래는 카드. 간격 하나만 정한다. */
export const Block = styled.section`
  display: grid;
  gap: ${space[4]};
  min-width: 0;
`;

/**
 * 표·출처를 담는 본문 카드. 넓은 폭에서는 표가 흰 카드 위에 눕고, 좁은 폭(표가 행 카드로 접히는 폭)에서는
 * 행이 카드 안의 옅은 면이 된다 — 카드 안 카드가 아니라 면 차이다.
 */
export const BlockCard = styled.div`
  ${cardElevation('base')};
  display: grid;
  gap: ${space[3]};
  min-width: 0;
  padding: clamp(${space[3]}, 2.4vw, ${space[6]});
  border-radius: ${CARD_RADIUS};
`;

/** 긴 표의 "모두 보기 / 앞부분만" — 표 바로 아래, 터치 타깃 높이. */
export const MoreButton = styled.button`
  justify-self: center;
  min-height: ${TOUCH_TARGET};
  padding: 0 ${space[5]};
  border: 0;
  border-radius: ${radius.pill};
  background: color-mix(in srgb, ${color.brand} 10%, ${color.surface});
  color: ${color.brandText};
  font: inherit;
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  cursor: pointer;

  &:hover {
    background: color-mix(in srgb, ${color.brand} 16%, ${color.surface});
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }
`;
