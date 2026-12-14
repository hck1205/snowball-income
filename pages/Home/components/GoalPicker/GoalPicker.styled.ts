import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, cardElevation, color, font, hiddenScrollbar, media, motion, radius, shadow, space } from '@/shared/styles';
import type { LandingGoalKind } from '@/shared/constants/landingGoals';

/* --------------------------------------------------------------------------
 * 첫 화면(/)의 **목표 여섯**.
 *
 * ## 2026-12-14 개편 — 히어로 아래로 내려왔다
 * 전에는 이 여섯이 첫 화면의 전부였고 390px 접힘 예산이 여기 걸려 있었다(그래서 좁은 폭에서도 3열로
 * 욱여넣었다). 지금은 히어로 바로 계산(QuickCalc)이 첫 화면의 질문에 즉답하고, 이 카드들은 그 아래에서
 * **목표별 입구**가 된다. 접힘 예산이 풀린 대신 글자가 커졌다.
 *  · 좁은 폭(640 이하): 묶음마다 **가로로 미는 카드 줄**. 세 장이 2.3장쯤 보여 더 있다는 것을 형태가 말한다.
 *  · 그 위: 3열 격자.
 *
 * ## 새 카드 언어
 * 흰 카드 · 테두리 없음 · 옅은 그림자(cardElevation base). 틴트 면과 손그림 테두리는 걷었다.
 * 🔴 답 숫자에 축 색을 칠하지 않는다 — 본문색이다(DESIGN.md 1장, 숫자는 진지하게).
 *
 * ## 색은 **묶음 단위로만**
 *  · 자산 → accent(틸) — 토큰 정의상 **성장·복리**의 축이다.
 *  · 배당 → accentAlt(그린) — 토큰 정의상 **목표·현금흐름**의 축이다.
 * 색이 서는 자리는 묶음 머리의 막대와 카드의 아이콘 타일뿐이다.
 * 🔴 카드마다 다른 색을 주지 마라. 여섯 색이 서면 위계가 아니라 소음이고, **어느 목표를 권하는
 *   것처럼** 보인다(투자 권유 금지). 자산 셋과 배당 셋의 시각 무게는 서로 같아야 한다 — 그래야
 *   어느 쪽이 실제로 눌리는지 읽을 수 있다(goal_selected 가 재려는 값이다).
 *
 * ⚠ 진입 애니메이션 금지 — 랜딩 모션 0 규율을 이 화면도 그대로 잇는다. 호버·누름만 기존 토큰 안에서.
 * -------------------------------------------------------------------------- */

/** 묶음의 색 축. 🔴 카드가 아니라 **묶음**이 고른다(위 머리말). */
type Toned = { tone: LandingGoalKind };

const toneFill = (tone: LandingGoalKind) => (tone === 'asset' ? color.accent : color.accentAlt);

export const PickerRoot = styled.div`
  display: grid;
  gap: ${space[5]};
  min-width: 0;
`;

export const GoalGroup = styled.section`
  display: grid;
  gap: ${space[3]};
  min-width: 0;
`;

/**
 * 묶음 머리. 라벨과 힌트가 **한 줄**에 앉는다.
 * 라벨 앞의 색 막대가 이 묶음의 축을 말한다(글자에 색을 칠하지 않는 이유: 대비를 잃는다).
 */
export const GroupHead = styled.h3<Toned>`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: ${space[2]};
  margin: 0;
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  color: ${color.text};

  &::before {
    content: '';
    align-self: center;
    width: 4px;
    height: 0.95em;
    border-radius: ${radius.pill};
    background: ${({ tone }) => toneFill(tone)};
  }
`;

export const GroupHint = styled.span`
  font-size: ${font.size.sm};
  font-weight: ${font.weight.regular};
  color: ${color.textMuted};
`;

/**
 * 좁은 폭은 가로 줄, 넓은 폭은 3열.
 * ⚠ 가로 줄의 위아래 여백은 카드 그림자가 잘리지 않게 하는 자리다(overflow 가 그림자까지 자른다).
 */
export const GoalGrid = styled.ul`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(156px, 44%);
  gap: ${space[3]};
  margin: calc(-1 * ${space[2]}) 0;
  padding: ${space[2]} 0;
  list-style: none;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
  ${hiddenScrollbar};

  ${media.up('mobileWide')} {
    grid-auto-flow: row;
    grid-auto-columns: auto;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin: 0;
    padding: 0;
    overflow: visible;
  }
`;

export const GoalItem = styled.li`
  min-width: 0;
  scroll-snap-align: start;
`;

/**
 * 카드. 흰 면 + 옅은 그림자.
 * ⚠ 호버에서 **위로 뜬다**(2px). 크기·색이 아니라 높이로 반응해야 여섯 장의 무게가 유지된다.
 */
export const GoalCard = styled(Link)`
  ${cardElevation('base')};
  display: flex;
  flex-direction: column;
  gap: ${space[3]};
  height: 100%;
  padding: ${space[4]};
  border-radius: ${CARD_RADIUS};
  color: ${color.text};
  text-decoration: none;
  transition: transform ${motion.base} ${motion.ease}, box-shadow ${motion.base} ${motion.ease};

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${shadow.e2};
  }

  &:active {
    transform: translateY(0);
  }

  /* 넓은 폭에서는 **내용이 자란다.** 여백만 자라면 카드가 빈 사각형이 된다. */
  ${media.up('tablet')} {
    padding: ${space[5]} ${space[6]};
  }
`;

/** 아이콘 타일 + 목표 이름 한 줄. */
export const GoalTop = styled.span`
  display: flex;
  align-items: center;
  gap: ${space[2]};
`;

/** 목표 그 자체. 카드 제목 크기다 — 훑는 눈이 여기서 멈춘다. */
export const GoalLabel = styled.span`
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.tight};
  word-break: keep-all;

  ${media.up('tablet')} {
    font-size: ${font.size.xl};
  }
`;

export const GoalPreviewBlock = styled.span`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

/** 조건절. 답보다 반드시 작고 흐리다 — 같은 무게면 숫자가 문장에 묻힌다. */
export const GoalPreviewLead = styled.span`
  font-size: ${font.size.xs};
  color: ${color.textMuted};
  word-break: keep-all;

  ${media.up('tablet')} {
    font-size: ${font.size.sm};
  }
`;

/** 답. 이 카드의 후킹이라 카드에서 가장 큰 글자다. 🔴 색은 본문색(숫자에 accent 금지). */
export const GoalPreviewValue = styled.span`
  font-family: ${font.dataNumeric};
  font-size: ${font.size['2xl']};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.tight};
  color: ${color.text};
  ${font.numeric};
  white-space: nowrap;

  ${media.up('tablet')} {
    font-size: ${font.size['3xl']};
  }
`;

/** 목표의 뜻("첫 목돈"·"생활비의 절반"). 셋 중 가장 약하다. */
export const GoalCaption = styled.span`
  margin-top: auto;
  font-size: ${font.size.xs};
  color: ${color.textMuted};
  word-break: keep-all;

  ${media.up('tablet')} {
    font-size: ${font.size.sm};
  }
`;
