import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, CONTROL_HEIGHT, cardElevation, color, font, motion, radius, space } from '@/shared/styles';

/* -------------------------------------------------------------------------- */
/* 빈 상태                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * 검색·필터가 아무것도 못 찾았을 때 — 이 화면에서 **가장 자주 방치되는 자리**다.
 *
 * 종전 빈 상태는 회색 점선 상자 안의 한 문장뿐이었다(그마저도 레지스트리가 통째로 빌 때만 떴다).
 * 여기서는 마스코트 + 무엇을 어떻게 바꾸면 되는지 + **바로 누를 수 있는 대안 티커 3종**을 준다.
 * 빈 화면이 막다른 길이 되지 않게 하는 것이 이 블록의 유일한 일이다.
 *
 * ⚠ 면은 중립이다(마스코트가 서는 브랜드 표면이지만 채도 면은 아니다).
 *
 * 2026-12-14 개편: 점선 회색 상자 → **본문 카드**(`cardElevation('base')`). 기본 프리셋(hippo)은
 * 틴트 캔버스라 흰 카드가 곧 덩어리이고, 흰 캔버스 프리셋에서는 같은 선언이 헤어라인 테두리로
 * 읽힌다(surfaces.ts 의 base 주석) — 어느 쪽에서도 패널이 사라지지 않는다.
 */
export const EmptyState = styled.div`
  display: grid;
  justify-items: center;
  gap: ${space[3]};
  padding: clamp(32px, 5vw, 56px) ${space[4]};
  border-radius: ${CARD_RADIUS};
  ${cardElevation('base')}
  text-align: center;
`;

export const EmptyGlyph = styled.span`
  display: inline-flex;
  color: ${color.identity};
`;

/**
 * 빈 상태 제목 — 전 화면 공통 곡선 `clamp(2xl, 2.6vw, 4xl)`(20~30px).
 * 종전 `clamp(lg, 2vw, 2xl)` 은 @1280 에서 20px 이라 **바로 아래 티커 카드 제목(20px)과 같은 크기**였다.
 * 같은 크기는 위계가 아니다 — 빈 상태에서 제일 먼저 읽혀야 할 문장이 카드 한 장과 동급이었다.
 */
export const EmptyTitle = styled.p`
  margin: 0;
  font-size: clamp(${font.size['2xl']}, 2.6vw, ${font.size['4xl']});
  font-weight: ${font.weight.bold};
  letter-spacing: -0.02em;
  color: ${color.text};
  word-break: keep-all;
`;

export const EmptyText = styled.p`
  margin: 0;
  max-width: 44ch;
  font-size: ${font.size.base};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
  word-break: keep-all;
`;

export const EmptyActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${space[2]};
  margin-top: ${space[1]};
`;

/** 빈 상태의 대안 티커 칩 — 폭이 짧아(<180px) 면으로 세어지지 않는다. */
export const EmptySuggestion = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: ${CONTROL_HEIGHT.md};
  padding: 0 ${space[4]};
  border-radius: ${radius.pill};
  border: 1px solid transparent;
  background: color-mix(in srgb, ${color.brand} 10%, transparent);
  color: ${color.text};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  text-decoration: none;
  ${font.numeric};
  transition: border-color ${motion.fast} ${motion.ease}, background ${motion.fast} ${motion.ease};

  &:hover {
    border-color: ${color.brand};
  }
`;
