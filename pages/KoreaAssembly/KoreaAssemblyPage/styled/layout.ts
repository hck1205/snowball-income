import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, TOUCH_TARGET, cardElevation, color, font, radius, space } from '@/shared/styles';

/**
 * 이 화면에만 있는 조판.
 *
 * 🔴 섹션 뼈대(제목 밑줄·부제·타일 줄·한계 판)는 여기 없다 — **`components/common/DataSection`** 이
 * 소유한다. 미국 화면·국민연금·증시 캘린더가 같은 조판을 쓴다. 여기에 다시 만들지 마라.
 */

/** 미국 화면으로 건너가는 안내 판의 본문 단락. 한 문단이 길어 읽는 폭을 따로 묶는다. */
export const BridgeBody = styled.p`
  margin: 0;
  max-width: 68ch;
  color: ${color.textSecondary};
  font-size: ${font.size.base};
  line-height: 1.75;
`;

/**
 * 미국 화면으로 가는 링크.
 *
 * ⚠ `SectionLink`(공용)는 `<a href>` 라 외부 문서용이다. 앱 안에서 옮기는 링크에 그걸 쓰면
 *   전체 새로고침이 일어난다 — 라우터 `Link` 로 둔다.
 */
export const BridgeLink = styled(Link)`
  align-self: start;
  color: ${color.brandText};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  text-decoration: none;
  border-bottom: 1px solid transparent;
  padding-top: ${space[1]};

  &:hover,
  &:focus-visible {
    border-bottom-color: currentColor;
  }
`;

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
