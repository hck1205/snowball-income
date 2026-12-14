import styled from '@emotion/styled';

import { CARD_RADIUS, appHeaderHeight, cardElevation, color, font, media, radius, space } from '@/shared/styles';

/*
 * 배당일 답 상자 — 투자금별 배당 답 상자(TickerIncomeAnswer)와 같은 data 면 문법(크기·굵기·헤어라인).
 * 채도 면을 깔지 않는다: 이 화면의 틴트 예산(2면)은 이미 찼다. 위계는 크기와 굵기, 헤어라인이 만든다.
 */

export const AnswerSection = styled.section`
  display: grid;
  gap: ${space[4]};
  padding: clamp(${space[4]}, 3vw, ${space[6]});
  /* 2026-12-13 개편: 테두리 상자 → 공용 카드 면(테두리 없음 + 옅은 그림자). */
  border-radius: ${CARD_RADIUS};
  ${cardElevation('base')}
  min-width: 0;
  scroll-margin-top: calc(${appHeaderHeight} + 72px);
`;

export const AnswerHeading = styled.h2`
  margin: 0;
  font-size: clamp(${font.size['2xl']}, 2.2vw, ${font.size['3xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.02em;
  line-height: 1.3;
  color: ${color.text};
`;

/** 주인공 숫자 둘(지금 / 재투자 후). 모바일에서는 위아래로 쌓는다. */
export const AnswerLead = styled.dl`
  margin: 0;
  display: grid;
  /* 칸이 2~3개라(공시된 다음 배당이 있으면 3) 폭에 맞춰 채운다. */
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: ${space[3]};

  ${media.down('mobileWide')} {
    grid-template-columns: minmax(0, 1fr);
    gap: ${space[3]};
  }
`;

/** 대표 숫자 타일 — 카드 안이라 카드를 또 세우지 않고 면 차이(surfaceMuted)로 묶는다. */
export const AnswerLeadItem = styled.div`
  display: grid;
  align-content: start;
  gap: ${space[1]};
  padding: ${space[4]};
  border-radius: ${radius.md};
  background: ${color.surfaceMuted};
  min-width: 0;
`;

export const AnswerLeadLabel = styled.dt`
  font-size: ${font.size.sm};
  font-weight: ${font.weight.medium};
  color: ${color.textMuted};
`;

export const AnswerLeadValue = styled.dd`
  margin: 0;
  font-size: clamp(${font.size['2xl']}, 3.4vw, ${font.size['4xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: ${color.text};
  ${font.numeric};
  overflow-wrap: anywhere;
`;

export const AnswerLeadCaption = styled.span`
  font-size: ${font.size.xs};
  color: ${color.textMuted};
`;
export const AnswerNote = styled.p`
  margin: 0;
  font-size: ${font.size.xs};
  line-height: 1.6;
  color: ${color.textMuted};
`;
