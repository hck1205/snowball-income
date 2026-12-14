import styled from '@emotion/styled';
import { CARD_RADIUS, cardElevation, color, font, media, radius, space } from '@/shared/styles';

/**
 * 이번 주 — 날짜 묶음. 머리(날짜·건수) 아래 항목 줄들.
 * 2026-12-14 개편: 하루가 흰 카드 한 장이다(밑줄 머리 대신) — 날짜 경계가 면으로 갈린다.
 */
export const DayGroup = styled.section`
  ${cardElevation('base')};
  display: grid;
  gap: ${space[2]};
  padding: ${space[4]};
  border-radius: ${CARD_RADIUS};

  ${media.up('tabletSm')} {
    padding: ${space[5]};
  }
`;

export const DayHead = styled.h2`
  display: flex;
  align-items: baseline;
  gap: ${space[2]};
  margin: 0 0 ${space[1]};
  font-size: ${font.size.lg};
  font-weight: ${font.weight.extrabold};
  color: ${color.text};
`;

export const DayCount = styled.span`
  font-size: ${font.size.base};
  font-weight: ${font.weight.medium};
  color: ${color.textSecondary};
`;

/** 이번 주 항목 한 줄 — 시간(고정 폭, 오른쪽 정렬) · 배지 · 내용. */
export const EventRow = styled.li`
  display: grid;
  grid-template-columns: 104px 84px minmax(0, 1fr);
  align-items: center;
  gap: ${space[3]};
  padding: ${space[2]} ${space[3]};
  border-radius: ${radius.sm};

  &:nth-of-type(odd) {
    background: ${color.surfaceSunken};
  }

  /* 배지는 글자 폭만 — 칸 폭(stretch)으로 늘어나면 알약이 아니라 막대가 된다. */
  > :nth-child(2) {
    justify-self: start;
  }

  /* 좁은 폭: 시간 · 배지를 첫 줄에, 내용을 둘째 줄 전폭에 — 카드 안 세 열은 내용 칸이 110px 남짓으로 줄었다(2026-12-14). */
  ${media.down('mobile')} {
    grid-template-columns: auto minmax(0, 1fr);
    gap: ${space[1]} ${space[2]};

    > :first-child {
      text-align: left;
    }

    > :last-child {
      grid-column: 1 / -1;
    }
  }
`;

export const EventTime = styled.span`
  font-size: ${font.size.base};
  font-weight: ${font.weight.semibold};
  color: ${color.text};
  text-align: right;
  white-space: nowrap;
  ${font.numeric};
`;

export const EventLabel = styled.span`
  min-width: 0;
  font-size: ${font.size.md};
  color: ${color.text};
  overflow-wrap: anywhere;
`;

export const Emphasis = styled.strong`
  font-weight: ${font.weight.bold};
  color: ${color.text};
`;
