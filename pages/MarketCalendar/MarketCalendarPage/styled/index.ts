import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, TOUCH_TARGET, cardElevation, color, font, media, radius, space } from '@/shared/styles';

/**
 * 이 화면에만 있는 조각.
 *
 * 🔴 섹션 뼈대는 여기 없다 — `components/common/DataSection` 이 소유한다.
 *    달력 격자는 `../components/MonthGrid` 가 소유한다.
 */

/** 달력 아래 한 줄 — 그 달의 요약이거나, 빈칸의 뜻을 설명하는 말이다. */
export const MonthNote = styled.p`
  margin: 0;
  color: ${color.textSecondary};
  font-size: ${font.size.sm};
  line-height: 1.6;
`;

export const YearHeading = styled.h3`
  margin: 0 0 ${space[2]};
  color: ${color.text};
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
`;

/** 소개 페이지가 있는 종목만 링크가 된다 — 없는 곳으로 보내지 않는다. */
export const EarningsTicker = styled(Link)`
  font-family: ${font.dataNumeric};
  font-weight: ${font.weight.semibold};
  color: ${color.brandText};
  text-decoration: none;
  border-bottom: 1px solid transparent;

  &:hover,
  &:focus-visible {
    border-bottom-color: currentColor;
  }
`;

/* ── 2026-12-14 개편: 섹션 = SectionHeader(아이콘 타일) + 카드 ───────────────── */

/** 섹션 한 덩어리 — 머리는 공용 SectionHeader, 아래는 카드·표. 간격 하나만 정한다. */
export const Block = styled.section`
  display: grid;
  gap: ${space[4]};
  min-width: 0;
`;

/** 달력·출처처럼 맨 글줄이 캔버스에 흩어지던 자리를 담는 본문 카드. */
export const BlockCard = styled.div`
  ${cardElevation('base')};
  display: grid;
  gap: ${space[3]};
  min-width: 0;
  padding: clamp(${space[3]}, 2.4vw, ${space[6]});
  border-radius: ${CARD_RADIUS};
`;

/**
 * "오늘과 다음 거래일" 다섯 칸. 좁은 폭은 2열 — 주역(오늘)과 마지막 칸(서머타임 문구가 길다)은 한 줄을 다 쓴다.
 * 넓은 폭(760+)은 다섯 칸이 한 줄에 맞게 자동 배치한다.
 */
export const TodayGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${space[3]};
  min-width: 0;

  > :first-child,
  > :last-child {
    grid-column: 1 / -1;
  }

  ${media.up('tabletSm')} {
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));

    > :first-child,
    > :last-child {
      grid-column: auto;
    }
  }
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
