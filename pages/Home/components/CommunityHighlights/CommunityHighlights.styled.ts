import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, cardElevation, color, font, media, motion, radius, shadow, space } from '@/shared/styles';
import type { HighlightSlotId } from './CommunityHighlights.types';

/**
 * 첫 화면 커뮤니티 칸(2026-11-11). 도구 격자 **아래**에 선다.
 * 네 칸이 서로 다른 색 톤으로 "무슨 종류의 글인지"를 먼저 말한다. 색만이 아니라 라벨 글자가 함께 말한다.
 *
 * 2026-12-14 개편: 카드는 흰 면 + 옅은 그림자(테두리 없음)다. 색은 칸 라벨(알약)에만 남는다.
 * 글이 없는 안내 카드는 같은 카드 형태에 그 칸 색의 아주 옅은 알파 틴트만 깐다 — 점선 테두리는 걷었다.
 */

/** 칸별 톤 — 라벨 면·글자. 새 색 토큰을 만들지 않고 기존 의미 색을 나눠 쓴다. */
const TONE: Record<HighlightSlotId, { readonly ink: string; readonly text: string }> = {
  portfolio: { ink: color.brand, text: color.brandText },
  insight: { ink: color.accent, text: color.accentText },
  question: { ink: color.accentAlt, text: color.accentAltText },
  video: { ink: color.identity, text: color.identityText }
};

/** 캔버스 위에서도 보이는 알파 틴트(불투명 subtle 토큰은 틴트 캔버스 위에서 사라진다 — FOUNDATION 4장). */
const tint = (ink: string, percent: number): string => `color-mix(in srgb, ${ink} ${percent}%, transparent)`;

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space[4]};
`;

export const SectionMore = styled(Link)`
  flex: none;
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.brandText};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

export const Grid = styled.div`
  display: grid;
  gap: ${space[3]};

  ${media.up('mobileWide')} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  ${media.up('headerStack')} {
    gap: ${space[4]};
  }
`;

export const Card = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'slot' && prop !== 'empty'
})<{
  slot: HighlightSlotId;
  empty?: boolean;
}>`
  display: flex;
  flex-direction: column;
  gap: ${space[2]};
  min-width: 0;
  ${cardElevation('base')};
  padding: ${space[4]};
  border-radius: ${CARD_RADIUS};
  ${({ empty, slot }) => (empty ? `background: ${tint(TONE[slot].ink, 6)};` : '')}
  color: ${color.text};
  text-decoration: none;
  transition:
    transform ${motion.base} ${motion.ease},
    box-shadow ${motion.base} ${motion.ease};

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${shadow.e2};
  }

  ${media.up('headerStack')} {
    padding: ${space[5]};
  }
`;

export const SlotLabel = styled('span', {
  shouldForwardProp: (prop) => prop !== 'slot'
})<{ slot: HighlightSlotId }>`
  display: inline-flex;
  align-items: center;
  gap: ${space[1]};
  align-self: flex-start;
  padding: 2px ${space[2]};
  border-radius: ${radius.pill};
  background: ${({ slot }) => tint(TONE[slot].ink, 12)};
  color: ${({ slot }) => TONE[slot].text};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.semibold};
`;

export const Thumb = styled.span`
  display: block;
  overflow: hidden;
  border-radius: ${radius.md};
  aspect-ratio: 16 / 9;
  background: ${color.surfaceSunken};

  /* 넓은 화면에서 16:9 를 그대로 두면 이 카드만 다른 카드의 두 배 키가 된다 — 높이에 상한을 둔다. */
  ${media.up('mobileWide')} {
    aspect-ratio: auto;
    height: 160px;
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const CardTitle = styled.span`
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.snug};
`;

export const Excerpt = styled.span`
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  font-size: ${font.size.sm};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
`;

export const Stat = styled.span`
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.brandText};
  ${font.numeric};
`;

export const Meta = styled.span`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space[2]};
  margin-top: auto;
  font-size: ${font.size.xs};
  color: ${color.textMuted};
  ${font.numeric};
`;

export const MetaStat = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 2px;
`;
