import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, TOUCH_TARGET, cardElevation, color, font, motion, radius, space } from '@/shared/styles';

export const PageStack = styled.div`
  display: grid;
  gap: clamp(24px, 4vw, 40px);
  padding-block: ${space[6]} ${space[10]};
`;

/**
 * 섹션 격자 — 폭에 따라 열 수가 는다. 사이트맵은 훑는 지면이라 한 줄에 여러 묶음을 나란히 놓아
 * 전체를 한눈에 보게 한다(도넛·표처럼 한 화면을 독점하지 않는다).
 *
 * 2026-12-14 개편: 묶음마다 **흰 카드 한 장**(cardElevation base)이다. 맨 글줄 묶음은 캔버스 위에서
 * 서로 섞여 어디까지가 한 묶음인지 보이지 않았다 — 카드가 위계를 말한다.
 */
export const SitemapGrid = styled.div`
  display: grid;
  gap: ${space[4]};
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  align-items: start;
`;

export const Section = styled.section`
  display: grid;
  gap: ${space[3]};
  align-content: start;
  padding: ${space[5]} ${space[4]} ${space[4]};
  border-radius: ${CARD_RADIUS};
  ${cardElevation('base')}
`;

/** 카드 머리 — 아이콘 타일 + 묶음 이름. 타일은 장식이고 이름은 언제나 글자로 선다. */
export const SectionHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  padding-inline: ${space[1]};
`;

export const SectionTitle = styled.h2`
  margin: 0;
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.snug};
  color: ${color.text};
`;

export const SitemapLinkList = styled.ul`
  display: grid;
  gap: ${space[1]};
  margin: 0;
  padding: 0;
  list-style: none;
`;

/** 링크 한 줄 — 아이콘 + 라벨. 색 하나에 기대지 않게 글자가 언제나 함께 선다. 터치 타깃 48px. */
export const SitemapLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  min-height: ${TOUCH_TARGET};
  padding: ${space[2]} ${space[3]};
  border-radius: ${radius.md};
  color: ${color.textSecondary};
  text-decoration: none;
  font-size: ${font.size.base};
  line-height: ${font.leading.snug};
  transition: background-color ${motion.fast} ${motion.ease}, color ${motion.fast} ${motion.ease};

  svg {
    flex: none;
    color: ${color.textMuted};
  }

  &:hover {
    background: ${color.surfaceMuted};
    color: ${color.text};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }
`;
