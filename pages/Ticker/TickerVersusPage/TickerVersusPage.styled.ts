import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import {
  CARD_RADIUS,
  TOUCH_TARGET,
  cardElevation,
  color,
  font,
  media,
  motion,
  pickLift,
  pressTransition,
  pressableSubtle,
  radius,
  space
} from '@/shared/styles';

/*
 * 2026-12-14 개편 — 정보형 지면의 순서: 히어로 → 요약 카드 둘(핵심 숫자) → 비교표 카드 → 본문 카드 → 관련 링크 카드.
 * 종전은 캔버스 위 맨 글줄이라 표와 설명이 한 덩어리로 읽혔고, 좁은 폭에서는 공용 표의 caption 이
 * 글자 하나씩 세로로 쌓였다(스택 표의 display block 안에서 caption 이 폭 0 으로 줄어드는 결함).
 * 그래서 이 지면은 공용 표 대신 자기 표를 그린다 — 넓은 폭은 3열 표, 좁은 폭은 항목마다 카드.
 */

/** 바깥 틀 — 읽는 폭 960px. */
export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space[6]};
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding-bottom: ${space[8]};
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

/** 본문 카드 한 장(테두리 없는 흰 카드). */
export const Panel = styled.section`
  ${cardElevation('base')}
  border-radius: ${CARD_RADIUS};
  padding: ${space[6]};
  display: flex;
  flex-direction: column;
  gap: ${space[3]};
  min-width: 0;

  ${media.down('mobileWide')} {
    padding: ${space[5]} ${space[4]};
  }
`;

/** 카드 머리 — 아이콘 타일 + 제목. */
export const PanelHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  margin-bottom: ${space[1]};
`;

export const PanelTitle = styled.h2`
  margin: 0;
  font-size: ${font.size['2xl']};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.tight};
  color: ${color.text};
`;

export const Paragraph = styled.p`
  margin: 0;
  font-size: ${font.size.base};
  line-height: ${font.leading.relaxed};
  color: ${color.text};
`;

/* ── 요약 카드 둘 ─────────────────────────────────────────────── */

export const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${space[4]};

  ${media.down('mobileWide')} {
    grid-template-columns: minmax(0, 1fr);
    gap: ${space[3]};
  }
`;

export const SummaryCard = styled.article`
  ${cardElevation('base')}
  border-radius: ${CARD_RADIUS};
  padding: ${space[5]};
  display: flex;
  flex-direction: column;
  gap: ${space[4]};
  min-width: 0;
`;

export const SummaryHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  min-width: 0;
`;

export const SummaryIdentity = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space[1]};
  min-width: 0;
`;

export const SummarySide = styled.span`
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.textSecondary};
`;

export const SummaryName = styled.h2`
  margin: 0;
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.snug};
  color: ${color.text};
`;

/** 핵심 수치 3칸 — 카드 안 조각이라 면 색 차이(surfaceMuted)로만 나눈다(카드 안 카드 금지). */
export const SummaryFacts = styled.dl`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${space[2]};
  margin: 0;
`;

export const SummaryFact = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space[1]};
  padding: ${space[3]};
  border-radius: ${radius.md};
  background: ${color.surfaceMuted};
  min-width: 0;

  dt {
    font-size: ${font.size.xs};
    color: ${color.textSecondary};
  }

  dd {
    margin: 0;
    font-size: ${font.size.lg};
    font-weight: ${font.weight.bold};
    color: ${color.text};
    ${font.numeric};
  }

  ${media.down('mobileWide')} {
    dd {
      font-size: ${font.size.base};
    }
  }
`;

export const SummaryLink = styled(Link)`
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: ${space[1]};
  min-height: ${TOUCH_TARGET};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.brandText};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

/* ── 비교표 ───────────────────────────────────────────────────── */

export const CompareTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: ${font.size.sm};
  ${font.numeric};

  th,
  td {
    padding: ${space[3]};
    border-bottom: 1px solid ${color.border};
    text-align: left;
    vertical-align: top;
    line-height: ${font.leading.normal};
  }

  thead th {
    font-size: ${font.size.xs};
    font-weight: ${font.weight.semibold};
    color: ${color.textSecondary};
    white-space: nowrap;
  }

  tbody th {
    width: 22%;
    font-weight: ${font.weight.semibold};
    color: ${color.textSecondary};
  }

  tbody td {
    width: 39%;
    color: ${color.text};
  }

  tbody tr:last-of-type th,
  tbody tr:last-of-type td {
    border-bottom: none;
  }

  /* 좁은 폭: 항목마다 면 하나 — 항목 이름이 머리, 두 상품 값이 라벨과 함께 아래로. */
  ${media.down('tablet')} {
    thead {
      display: none;
    }

    tbody {
      display: flex;
      flex-direction: column;
      gap: ${space[2]};
    }

    tbody tr {
      display: block;
      padding: ${space[3]} ${space[4]};
      border-radius: ${radius.md};
      background: ${color.surfaceMuted};
    }

    tbody th,
    tbody td {
      display: block;
      width: auto;
      padding: 0;
      border-bottom: none;
    }

    tbody th {
      margin-bottom: ${space[2]};
      font-size: ${font.size.sm};
      color: ${color.text};
    }

    tbody td {
      padding: ${space[1]} 0;
      font-size: ${font.size.base};
    }

    tbody td + td {
      margin-top: ${space[1]};
    }

    tbody td::before {
      content: attr(data-label);
      display: block;
      font-size: ${font.size.xs};
      color: ${color.textSecondary};
    }
  }
`;

/* ── FAQ ─────────────────────────────────────────────────────── */

export const FaqList = styled.div`
  display: flex;
  flex-direction: column;
`;

export const FaqItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space[1]};
  padding: ${space[4]} 0;
  border-top: 1px solid ${color.border};

  &:first-of-type {
    border-top: none;
    padding-top: 0;
  }

  &:last-of-type {
    padding-bottom: 0;
  }
`;

/** 질문 한 줄 — 카드 제목(h2) 아래 단계. */
export const Question = styled.h3`
  margin: 0;
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.snug};
  color: ${color.text};
`;

export const Answer = styled.p`
  margin: 0;
  font-size: ${font.size.base};
  line-height: ${font.leading.relaxed};
  color: ${color.textSecondary};
`;

/** 각주 — 부속 면(sunken)이라 본문 카드보다 한 단계 가라앉는다. */
export const Note = styled.p`
  ${cardElevation('sunken')}
  margin: 0;
  padding: ${space[4]} ${space[5]};
  border-radius: ${CARD_RADIUS};
  font-size: ${font.size.sm};
  line-height: ${font.leading.relaxed};
  color: ${color.textSecondary};
`;

/* ── 관련 링크 카드 ───────────────────────────────────────────── */

export const LinksTitle = styled.h2`
  margin: 0 0 ${space[3]};
  font-size: ${font.size['2xl']};
  font-weight: ${font.weight.bold};
  color: ${color.text};
`;

export const Links = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: ${space[3]};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const LinkCard = styled(Link)`
  ${cardElevation('pick')}
  border-radius: ${CARD_RADIUS};
  display: flex;
  align-items: center;
  gap: ${space[3]};
  min-height: ${TOUCH_TARGET};
  padding: ${space[4]};
  font-size: ${font.size.base};
  font-weight: ${font.weight.semibold};
  color: ${color.text};
  text-decoration: none;
  transition:
    box-shadow ${motion.fast} ${motion.ease},
    border-color ${motion.fast} ${motion.ease},
    transform ${motion.fast} ${motion.ease},
    ${pressTransition};
  ${pressableSubtle}

  span {
    flex: 1;
    min-width: 0;
  }

  svg {
    flex: none;
    color: ${color.textSecondary};
  }

  &:hover,
  &:focus-visible {
    ${pickLift}
  }

  &:focus-visible {
    outline: 2px solid ${color.brand};
    outline-offset: 2px;
  }
`;
