import styled from '@emotion/styled';
import { CARD_RADIUS, appHeaderHeight, cardElevation, color, font, radius, space } from '@/shared/styles';

/**
 * 배당 날짜 지면(배당락일 · 월배당)의 바깥 틀(2026-12-14 개편 — 정보형 지면: 상단 요약 → 본문 카드 → 관련 링크).
 * 다섯 열 표가 좁은 폭에서 꺾이지 않도록 읽는 폭을 880 → 1040px 로 넓혔다.
 */
export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: clamp(16px, 2.4vw, 24px);
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding-bottom: ${space[7]};
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

/** 절 하나 = 흰 카드 한 장(테두리 없음). 요약 카드에서 눌러 내려올 때 헤더 아래에 멈춘다. */
export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space[3]};
  min-width: 0;
  padding: clamp(16px, 2.4vw, 28px);
  ${cardElevation('base')}
  border-radius: ${CARD_RADIUS};
  scroll-margin-top: calc(${appHeaderHeight} + ${space[4]});
`;

export const SectionHead = styled.h2`
  margin: 0;
  font-size: ${font.size['2xl']};
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.02em;
  color: ${color.text};
`;

export const Empty = styled.p`
  margin: 0;
  padding: ${space[4]};
  border-radius: ${radius.md};
  background: ${color.surfaceMuted};
  color: ${color.textSecondary};
`;

export const Note = styled.p`
  margin: 0;
  font-size: ${font.size.sm};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
`;

/** 맨 아래 근거 한 줄 — 카드에서 틴트를 뺀 부속 면. */
export const Footnote = styled.p`
  margin: 0;
  padding: ${space[4]};
  border-radius: ${radius.md};
  background: ${color.surfaceSunken};
  font-size: ${font.size.sm};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
`;
