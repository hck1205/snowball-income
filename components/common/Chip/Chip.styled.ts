import styled from '@emotion/styled';
import { color, font, hitAreaWithin, motion, pressable, pressTransition, radius, space } from '@/shared/styles';
import type { ChipVariant } from './Chip.types';

/**
 * 티커 칩.
 *
 * 예전에는 밋밋한 아웃라인 버튼이라 "선택 가능한 토큰"이 아니라 그냥 작은 버튼처럼 보였다.
 * pill 형태 + 선택 시 브랜드 채움으로 "이건 붙였다 뗐다 하는 조각"이라는 걸 형태로 말한다.
 *
 * variant(§4.6): 정보 배지로 쓸 때만 오로라 틴트(accent=틸 / accentAlt=그린). **선택 상태는 항상 brand** —
 * "선택=브랜드"라는 기존 학습을 variant가 침범하지 않는다.
 */

/*
 * 2026-12-13 개편: 칩은 **테두리 없는 pill 틴트 면**이다(높이 32px, 글자 13px).
 * neutral 의 면이 불투명 토큰이 아니라 글자색의 알파 혼합인 이유: 칩은 흰 카드 위에도 틴트 캔버스
 * 위에도 앉는다 — 알파 혼합은 깔린 면보다 항상 한 단 진해 어디서든 칩으로 읽힌다.
 * 선택됨 = 브랜드 틴트 면 + 브랜드 테두리 + 굵은 글자(색만으로 말하지 않는다).
 */
const VARIANT: Record<ChipVariant, { border: string; bg: string; text: string }> = {
  neutral: { border: 'transparent', bg: `color-mix(in srgb, ${color.text} 6%, transparent)`, text: color.textSecondary },
  accent: { border: 'transparent', bg: color.accentSubtle, text: color.accentText },
  accentAlt: { border: 'transparent', bg: color.accentAltSubtle, text: color.accentAltText }
};

export const ChipRoot = styled.span<{
  selected?: boolean;
  disabled?: boolean;
  interactive?: boolean;
  variant?: ChipVariant;
}>`
  display: inline-flex;
  align-items: center;
  gap: ${space[1]};
  max-width: 100%;
  min-height: 32px;
  padding: 0 ${space[1]} 0 ${space[3]};
  border: 1px solid ${({ selected, variant = 'neutral' }) => (selected ? color.brand : VARIANT[variant].border)};
  border-radius: ${radius.pill};
  background: ${({ selected, variant = 'neutral' }) => (selected ? color.brandSubtle : VARIANT[variant].bg)};
  color: ${({ selected, variant = 'neutral' }) => (selected ? color.brandText : VARIANT[variant].text)};
  font-size: ${font.size.xs};
  font-weight: ${({ selected }) => (selected ? font.weight.bold : font.weight.semibold)};
  opacity: ${({ disabled }) => (disabled ? 0.55 : 1)};
  transition: background-color ${motion.fast} ${motion.ease}, border-color ${motion.fast} ${motion.ease},
    color ${motion.fast} ${motion.ease};
`;

/** 칩 본체가 클릭 가능할 때. `<button>`으로 렌더된다. */
export const ChipButton = styled.button<{ selected?: boolean; hasRemove?: boolean; variant?: ChipVariant }>`
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  min-height: 32px;
  padding: 0 ${({ hasRemove }) => (hasRemove ? space[1] : space[3])} 0 ${space[3]};
  border: 1px solid ${({ selected, variant = 'neutral' }) => (selected ? color.brand : VARIANT[variant].border)};
  border-radius: ${radius.pill};
  background: ${({ selected, variant = 'neutral' }) => (selected ? color.brandSubtle : VARIANT[variant].bg)};
  color: ${({ selected, variant = 'neutral' }) => (selected ? color.brandText : VARIANT[variant].text)};
  font-family: inherit;
  font-size: ${font.size.xs};
  font-weight: ${({ selected }) => (selected ? font.weight.bold : font.weight.semibold)};
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color ${motion.fast} ${motion.ease}, border-color ${motion.fast} ${motion.ease},
    color ${motion.fast} ${motion.ease}, ${pressTransition};

  ${pressable}

  &:hover:not(:disabled) {
    border-color: ${({ selected }) => (selected ? color.brand : color.brandBorder)};
    background: ${({ selected }) => (selected ? color.brandSubtleHover : color.surfaceHover)};
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

export const ChipLabel = styled.span`
  min-width: 0;
  max-width: 140px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const ChipRemove = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: ${radius.pill};
  background: transparent;
  color: currentColor;
  font-family: inherit;
  font-size: ${font.size.xs};
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color ${motion.fast} ${motion.ease};

  /*
   * 20px 원이지만 히트 영역은 넓힌다.
   *
   * 🔴 2026-07-30 까지 여기 '::before' 에 'top/left/transform' 이 **없었다.** 그래서 44×44 영역이
   * 중앙이 아니라 버튼 왼쪽 위 모서리에서 **오른쪽·아래로** 뻗었고, 칩이 줄바꿈되는 목록
   * ('SelectedChipWrap', gap 8px)에서 **옆 칩과 아랫줄 칩을 덮었다** — 지우려고 눌렀는데 다른
   * 칩이 반응하는 버그였다.
   *
   * 이제 'hitAreaWithin' 이 정렬을 구조적으로 보장하고, 형제 간격(8px)을 넘지 않게 상한도 건다.
   */
  ${hitAreaWithin(space[2])}

  &:hover {
    background: ${color.brandSubtleHover};
  }
`;
