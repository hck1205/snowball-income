import styled from '@emotion/styled';
import { CONTROL_HEIGHT, color, font, media, motion, radius, space } from '@/shared/styles';

export const PanelHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${space[2]} ${space[3]};
`;

export const PanelTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  min-width: 0;
`;

/**
 * 계좌 비교 — 좁은 폭은 세로 3줄, mobileWide 이상은 3열. 카드 안 카드를 피해 칸은 테두리 없는 면 타일이다
 * (2026-12-14 개편 — docs/redesign/FOUNDATION.md 4절).
 */
export const Compare = styled.div`
  display: grid;
  gap: ${space[2]};

  ${media.up('mobileWide')} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

export const CompareItem = styled('div', { shouldForwardProp: (prop) => prop !== 'best' })<{ best?: boolean }>`
  display: grid;
  /* 라벨이 두 줄로 꺾여도 금액은 칸 아래쪽에 — 칸들의 금액이 같은 높이에 선다. */
  align-content: end;
  gap: ${space[1]};
  padding: ${space[3]} ${space[4]};
  border-radius: ${radius.md};
  background: ${({ best }) => (best ? `color-mix(in srgb, ${color.brand} 10%, transparent)` : color.surfaceMuted)};
  box-shadow: ${({ best }) => (best ? `inset 0 0 0 1px ${color.brandBorder}` : 'none')};
`;

export const BestMark = styled.span`
  justify-self: start;
  padding: 2px ${space[2]};
  border-radius: ${radius.pill};
  background: ${color.brand};
  color: ${color.onBrand};
  font-size: ${font.size['2xs']};
  font-weight: ${font.weight.bold};
`;

export const CompareLabel = styled.span`
  font-size: ${font.size.sm};
  color: ${color.textSecondary};
`;

export const CompareValue = styled.strong`
  font-size: ${font.size.xl};
  font-weight: ${font.weight.bold};
  color: ${color.text};
  ${font.numeric};
`;

/** 결론 문장 — 브랜드 틴트 면 위에 본문색으로(긴 문장을 색 글자로 칠하지 않는다). */
export const Highlight = styled.p`
  margin: 0;
  padding: ${space[3]} ${space[4]};
  border-radius: ${radius.md};
  background: color-mix(in srgb, ${color.brand} 8%, transparent);
  font-size: ${font.size.base};
  font-weight: ${font.weight.semibold};
  line-height: ${font.leading.normal};
  color: ${color.text};
`;

export const Notes = styled.div`
  display: grid;
  gap: ${space[2]};
`;

export const ToggleChip = styled('button', { shouldForwardProp: (prop) => prop !== 'active' })<{ active: boolean }>`
  min-height: ${CONTROL_HEIGHT.md};
  padding: 0 ${space[4]};
  border: 1px solid ${({ active }) => (active ? color.brandBorder : color.border)};
  border-radius: ${radius.pill};
  background: ${({ active }) => (active ? `color-mix(in srgb, ${color.brand} 12%, transparent)` : color.surfaceSunken)};
  color: ${({ active }) => (active ? color.brandText : color.textSecondary)};
  font: inherit;
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  cursor: pointer;
  transition: background-color ${motion.fast} ${motion.ease}, border-color ${motion.fast} ${motion.ease};
`;
