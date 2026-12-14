import styled from '@emotion/styled';
import { color, radius } from '@/shared/styles';
import type { IconTileSize, IconTileTone } from './IconTile.types';

/**
 * 톤 → 글리프 색. 면은 **같은 색의 알파 혼합**이라 흰 카드 위에도 틴트 캔버스 위에도 타일로 읽힌다
 * (불투명 틴트 토큰은 캔버스 위에서 배경과 거의 같아진다).
 * 글리프는 비텍스트라 3:1 기준이고, 여기 색은 전부 `contrast.test.ts` 의 NON_TEXT 쌍(surface 위 3:1)에 있다.
 */
const INK: Record<IconTileTone, string> = {
  brand: color.brand,
  accent: color.accent,
  accentAlt: color.accentAlt,
  identity: color.identity,
  neutral: color.textSecondary,
  success: color.success,
  warning: color.warning,
  danger: color.danger
};

const SIZE: Record<IconTileSize, { box: string; glyph: string; radius: string }> = {
  sm: { box: '32px', glyph: '16px', radius: radius.sm },
  md: { box: '44px', glyph: '22px', radius: radius.md },
  lg: { box: '56px', glyph: '28px', radius: radius.lg }
};

export const IconTileRoot = styled.span<{ $tone: IconTileTone; $size: IconTileSize }>`
  display: inline-grid;
  place-items: center;
  flex: 0 0 auto;
  width: ${({ $size }) => SIZE[$size].box};
  height: ${({ $size }) => SIZE[$size].box};
  border-radius: ${({ $size }) => SIZE[$size].radius};
  color: ${({ $tone }) => INK[$tone]};
  background: color-mix(in srgb, ${({ $tone }) => INK[$tone]} ${({ $tone }) => ($tone === 'neutral' ? 8 : 13)}%, transparent);
  line-height: 0;

  svg {
    width: ${({ $size }) => SIZE[$size].glyph};
    height: ${({ $size }) => SIZE[$size].glyph};
  }
`;
