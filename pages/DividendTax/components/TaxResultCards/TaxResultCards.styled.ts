import styled from '@emotion/styled';
import { CARD_RADIUS, cardElevation, color, font, radius, space } from '@/shared/styles';

/**
 * 결과 카드 격자 — 칸 폭이 220px 이상 나오면 나란히, 아니면 세로로 쌓는다. 화면 폭이 아니라 **칸 폭**으로 정해서
 * PC 2단의 오른쪽(약 780px)에서도, 태블릿 1단(약 720px)에서도 3열로 선다.
 */
export const ResultGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: clamp(12px, 1.6vw, 16px);
`;

/* 테두리 없는 흰 카드(2026-12-14 개편 — 카드가 위계다). */
export const ResultCard = styled.section`
  display: grid;
  grid-template-rows: auto auto auto 1fr;
  align-content: start;
  gap: ${space[2]};
  padding: clamp(16px, 2vw, 20px);
  ${cardElevation('base')}
  border-radius: ${CARD_RADIUS};
  min-width: 0;
`;

export const CardHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[2]};
  min-width: 0;
`;

export const Eyebrow = styled.span`
  min-width: 0;
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  line-height: ${font.leading.snug};
  color: ${color.textSecondary};
`;

export const BigValue = styled.strong`
  margin-top: ${space[1]};
  font-size: clamp(${font.size['2xl']}, 2.6vw, ${font.size['4xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: ${color.text};
  ${font.numeric};
`;

export const StatusBadge = styled('span', { shouldForwardProp: (prop) => prop !== 'tone' })<{ tone: 'ok' | 'warn' | 'info' }>`
  justify-self: start;
  display: inline-flex;
  align-items: center;
  min-height: 26px;
  padding: 2px ${space[3]};
  border-radius: ${radius.pill};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.bold};
  /* 주의(warn)는 danger 틴트 면 + 본문색 — hippo 의 액센트(민트)는 "괜찮다/성장"으로 읽혀 주의를 말하지 못한다.
     상태 이름은 글자가 함께 말한다(색 단독 채널 금지). */
  background: ${({ tone }) =>
    tone === 'warn' ? color.dangerSurface : tone === 'ok' ? `color-mix(in srgb, ${color.brand} 12%, transparent)` : color.surfaceSunken};
  color: ${({ tone }) => (tone === 'warn' ? color.text : tone === 'ok' ? color.brandText : color.textSecondary)};
`;
