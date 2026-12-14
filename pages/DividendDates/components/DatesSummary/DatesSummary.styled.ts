import styled from '@emotion/styled';
import { CARD_RADIUS, cardElevation, color, font, motion, space } from '@/shared/styles';

/** 절 수(2~3)만큼 나란히 — 좁은 폭에서는 칸 폭 160px 아래로 내려가면 줄을 바꾼다. */
export const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr));
  gap: clamp(10px, 1.6vw, 16px);
`;

export const SummaryButton = styled.button`
  display: grid;
  justify-items: start;
  align-content: start;
  gap: ${space[2]};
  min-width: 0;
  padding: clamp(14px, 2vw, 20px);
  ${cardElevation('base')}
  border-radius: ${CARD_RADIUS};
  color: ${color.text};
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color ${motion.fast} ${motion.ease};

  &:hover {
    border-color: ${color.brandBorder};
  }
`;

export const SummaryTitle = styled.span`
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  line-height: ${font.leading.snug};
  color: ${color.textSecondary};
`;

export const SummaryCount = styled.strong`
  font-size: clamp(${font.size['2xl']}, 2.6vw, ${font.size['4xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: ${color.text};
  ${font.numeric};
`;

export const SummaryJump = styled.span`
  font-size: ${font.size.xs};
  font-weight: ${font.weight.semibold};
  color: ${color.brandText};
`;
