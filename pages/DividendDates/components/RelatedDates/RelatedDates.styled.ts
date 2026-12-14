import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, TOUCH_TARGET, cardElevation, color, font, motion, space } from '@/shared/styles';

export const Root = styled.div`
  display: grid;
  gap: ${space[3]};
  margin-top: ${space[2]};
`;

/** 관련 일정 링크 카드 묶음 — 칸 폭 220px 이상이면 나란히. */
export const Links = styled.nav`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
  gap: ${space[3]};
`;

export const LinkCard = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  min-height: ${TOUCH_TARGET};
  padding: ${space[3]} ${space[4]};
  ${cardElevation('base')}
  border-radius: ${CARD_RADIUS};
  color: ${color.text};
  text-decoration: none;
  transition: border-color ${motion.fast} ${motion.ease};

  > svg {
    flex: none;
    color: ${color.textMuted};
  }

  &:hover {
    border-color: ${color.brandBorder};
  }
`;

export const LinkLabel = styled.span`
  flex: 1;
  min-width: 0;
  font-size: ${font.size.base};
  font-weight: ${font.weight.semibold};
`;
