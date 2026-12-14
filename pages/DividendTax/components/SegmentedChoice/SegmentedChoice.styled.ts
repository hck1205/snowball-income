import styled from '@emotion/styled';
import { CONTROL_HEIGHT, color, font, motion, radius, space } from '@/shared/styles';

/** InputField 의 FieldWrapper 와 같은 골격(라벨 줄 + 컨트롤). */
export const Field = styled.div`
  display: grid;
  gap: ${space[2]};
  min-width: 0;
`;

export const FieldLabel = styled.span`
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.textSecondary};
`;

/**
 * 3칸 선택 — 입력칸(채움형 48px)과 같은 높이·같은 면(2026-12-14 개편). 고른 칸은 흰 면이 올라오고 글자가 굵어진다
 * (색만이 아니라 면·굵기·aria-checked 가 함께 말한다).
 */
export const Segmented = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  min-height: ${CONTROL_HEIGHT.lg};
  padding: 4px;
  gap: 4px;
  border: 1px solid ${color.border};
  border-radius: ${radius.md};
  background: ${color.surfaceSunken};
`;

export const SegmentButton = styled('button', { shouldForwardProp: (prop) => prop !== 'active' })<{ active: boolean }>`
  min-width: 0;
  min-height: 38px;
  padding: 0 ${space[1]};
  border: 0;
  border-radius: calc(${radius.md} - 4px);
  background: ${({ active }) => (active ? color.surface : 'transparent')};
  box-shadow: ${({ active }) => (active ? `0 0 0 1px ${color.brandBorder}` : 'none')};
  color: ${({ active }) => (active ? color.brandText : color.textSecondary)};
  font: inherit;
  font-size: ${font.size.sm};
  font-weight: ${({ active }) => (active ? font.weight.bold : font.weight.medium)};
  cursor: pointer;
  white-space: nowrap;
  transition: background-color ${motion.fast} ${motion.ease}, color ${motion.fast} ${motion.ease};

  &:hover:not([aria-checked='true']) {
    color: ${color.text};
  }
`;
