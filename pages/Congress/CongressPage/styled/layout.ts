import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, TOUCH_TARGET, cardElevation, color, font, radius, space } from '@/shared/styles';

/**
 * 이 화면에만 있는 조판.
 *
 * 🔴 섹션 뼈대(제목 밑줄·부제·타일 줄·한계 판)는 여기 없다 — **`components/common/DataSection`** 이
 * 소유한다. 국민연금·증시 캘린더가 같은 조판을 쓰기 때문이다. 여기에 다시 만들지 마라.
 */

/** 대한민국 국회 안내 판의 본문 단락. 한 문단이 길어 읽는 폭을 따로 묶는다. */
export const KoreaBody = styled.p`
  margin: 0;
  max-width: 68ch;
  color: ${color.textSecondary};
  font-size: ${font.size.base};
  line-height: 1.75;
`;

/**
 * 대한민국 화면으로 가는 링크.
 *
 * ⚠ `SectionLink`(공용)는 `<a href>` 라 외부 문서용이다. 앱 안에서 옮기는 링크에 그걸 쓰면
 *   전체 새로고침이 일어난다 — 라우터 `Link` 로 둔다.
 */
export const KoreaLink = styled(Link)`
  align-self: start;
  padding-top: ${space[1]};
  color: ${color.brandText};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  text-decoration: none;
  border-bottom: 1px solid transparent;

  &:hover,
  &:focus-visible {
    border-bottom-color: currentColor;
  }
`;

/**
 * 종목 표의 축 전환(거래 건수 ↔ 신고 금액).
 *
 * 🔴 두 축이 **다른 종목**을 위로 올리기 때문에 있는 컨트롤이다 — 거래가 잦은 종목과 돈이 큰
 * 종목은 같지 않다(실측: AESI 는 3건인데 신고 금액 하한이 520만 달러다).
 * ⚠ 상태는 색이 아니라 aria-pressed 와 글자 무게가 함께 말한다(색 단독 채널 금지).
 */
export const AxisRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space[2]};
`;

export const AxisLabel = styled.span`
  color: ${color.textSecondary};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
`;

/** 2026-12-14 개편: pill 칩 — 테두리 대신 면. 켜진 칩은 브랜드 채움, 높이는 터치 타깃. */
export const AxisButton = styled.button<{ $active: boolean }>`
  min-height: ${TOUCH_TARGET};
  padding: 0 ${space[4]};
  border: 0;
  border-radius: ${radius.pill};
  background: ${({ $active }) => ($active ? color.brand : `color-mix(in srgb, ${color.brand} 8%, ${color.surface})`)};
  color: ${({ $active }) => ($active ? color.onBrand : color.textSecondary)};
  font: inherit;
  font-size: ${font.size.sm};
  font-weight: ${({ $active }) => ($active ? font.weight.bold : font.weight.medium)};
  cursor: pointer;

  &:hover {
    color: ${({ $active }) => ($active ? color.onBrand : color.brandText)};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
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
