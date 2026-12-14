import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, cardElevation, color, font, media, motion, shadow, space } from '@/shared/styles';

/* --------------------------------------------------------------------------
 * 도구 바로가기 격자 — 모바일 2열 · 태블릿 3열 · PC 4열.
 *
 * 타일 = 흰 카드(테두리 없음, 옅은 그림자) + 아이콘 타일 + 이름 + 한 줄 설명.
 * 좁은 폭에서는 아이콘이 위, 글자가 아래(두 칸에 이름이 접히지 않게). 넓은 폭도 같은 세로 배치다 —
 * 폭이 자라면 글자가 커지고 여백이 함께 자란다(빈 사각형이 되지 않게).
 * -------------------------------------------------------------------------- */

export const ToolSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space[4]};
`;

export const ToolList = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${space[3]};
  margin: 0;
  padding: 0;
  list-style: none;

  ${media.up('tabletSm')} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  ${media.up('headerStack')} {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: ${space[4]};
  }

  > li {
    min-width: 0;
  }
`;

export const ToolCard = styled(Link)`
  ${cardElevation('base')};
  display: flex;
  flex-direction: column;
  gap: ${space[2]};
  height: 100%;
  padding: ${space[3]} ${space[4]} ${space[4]};
  border-radius: ${CARD_RADIUS};
  color: ${color.text};
  text-decoration: none;
  transition: transform ${motion.base} ${motion.ease}, box-shadow ${motion.base} ${motion.ease};

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${shadow.e2};
  }

  &:active {
    transform: translateY(0);
  }

  ${media.up('tabletSm')} {
    gap: ${space[3]};
    padding: ${space[4]};
  }

  ${media.up('headerStack')} {
    padding: ${space[5]};
  }
`;

export const ToolText = styled.span`
  display: flex;
  flex-direction: column;
  gap: ${space[1]};
  min-width: 0;
`;

export const ToolName = styled.span`
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.snug};
  word-break: keep-all;

  ${media.up('headerStack')} {
    font-size: ${font.size.lg};
  }
`;

export const ToolDescription = styled.span`
  font-size: ${font.size.xs};
  line-height: ${font.leading.normal};
  color: ${color.textMuted};
  word-break: keep-all;

  ${media.up('tabletSm')} {
    font-size: ${font.size.sm};
  }
`;
