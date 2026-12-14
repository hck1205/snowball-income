import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { TOUCH_TARGET, color, font, motion, radius, space } from '@/shared/styles';

export const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  min-width: 0;
`;

/** 은퇴 후 건강보험 — 피부양자 판정 배지 · 다음 계산기로 가는 링크. */
export const StatusBadge = styled('span', { shouldForwardProp: (prop) => prop !== 'tone' })<{ tone: 'ok' | 'warn' }>`
  justify-self: start;
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 2px ${space[3]};
  border-radius: ${radius.pill};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  /* 주의는 danger 틴트 면 + 본문색(hippo 의 민트 액센트는 "괜찮다"로 읽힌다). */
  background: ${({ tone }) => (tone === 'warn' ? color.dangerSurface : `color-mix(in srgb, ${color.brand} 12%, transparent)`)};
  color: ${({ tone }) => (tone === 'warn' ? color.text : color.brandText)};
`;

export const LinkRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space[2]} ${space[3]};
`;

export const SecondaryLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: ${TOUCH_TARGET};
  padding: 0 ${space[5]};
  border-radius: ${radius.md};
  background: color-mix(in srgb, ${color.brand} 10%, transparent);
  color: ${color.brandText};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  text-decoration: none;
  transition: background-color ${motion.fast} ${motion.ease};

  &:hover {
    background: color-mix(in srgb, ${color.brand} 16%, transparent);
  }
`;

export const Strong = styled.p`
  margin: 0;
  font-size: ${font.size.base};
  font-weight: ${font.weight.semibold};
  color: ${color.text};
`;
