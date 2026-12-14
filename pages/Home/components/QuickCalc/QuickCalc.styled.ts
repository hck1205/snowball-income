import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import {
  CARD_RADIUS,
  CONTROL_HEIGHT,
  cardElevation,
  color,
  font,
  media,
  motion,
  pressable,
  pressTransition,
  radius,
  space
} from '@/shared/styles';

/* --------------------------------------------------------------------------
 * 히어로 바로 계산 카드(2026-12-14 개편).
 *
 * 화면의 **주역 카드 하나**라 raised 층이다(cardElevation 규약: 화면당 하나).
 * 순서는 답 → 목표 → 매달 넣을 돈 → 주 버튼 → 가정. 답이 엄지보다 위에 있어야 칩을 누를 때 보인다.
 *
 * 🔴 숫자에 accent 를 칠하지 않는다(DESIGN.md 1장 — 숫자는 진지하게). 가장 큰 숫자도 본문색이다.
 * 🔴 선택 상태는 색만으로 말하지 않는다 — 테두리와 굵기가 함께 바뀌고 aria-pressed 가 같은 말을 한다.
 * -------------------------------------------------------------------------- */

/** 칩·스텝퍼의 바탕. 흰 카드 위에서 한 단 들어가 보이는 중립 혼합이다(불투명 토큰은 카드와 같아진다). */
const neutralFill = `color-mix(in srgb, ${color.text} 5%, transparent)`;
const neutralFillHover = `color-mix(in srgb, ${color.text} 9%, transparent)`;
const brandTint = `color-mix(in srgb, ${color.brand} 12%, transparent)`;

export const CalcCard = styled.div`
  ${cardElevation('raised')};
  display: flex;
  flex-direction: column;
  gap: ${space[5]};
  min-width: 0;
  padding: ${space[5]} ${space[4]};
  border-radius: ${CARD_RADIUS};

  ${media.up('mobileWide')} {
    padding: ${space[6]};
  }

  ${media.up('headerStack')} {
    padding: ${space[8]};
    gap: ${space[6]};
  }
`;

/* ── 답 ─────────────────────────────────────────────────────────────────── */

export const ResultBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space[2]};
`;

/** 조건절 — 답보다 반드시 작고 흐리다. 목표 이름만 본문색으로 세운다. */
export const ResultLead = styled.p`
  margin: 0;
  font-size: ${font.size.base};
  color: ${color.textSecondary};
  word-break: keep-all;

  strong {
    font-weight: ${font.weight.bold};
    color: ${color.text};
  }
`;

/** 화면에서 가장 큰 숫자. 본문색 · 숫자 서체 · 자릿수 고정. */
export const ResultDuration = styled.p`
  margin: 0;
  font-family: ${font.dataNumeric};
  font-size: clamp(${font.size['5xl']}, 6vw, ${font.size['6xl']});
  font-weight: ${font.weight.extrabold};
  line-height: ${font.leading.tight};
  letter-spacing: -0.02em;
  color: ${color.text};
  ${font.numeric};
  word-break: keep-all;
`;

/** "걸립니다" — 숫자 옆 꼬리. 본문 서체로 작게 붙어 숫자만 크게 읽힌다. */
export const ResultDurationSuffix = styled.span`
  font-family: inherit;
  font-size: ${font.size.xl};
  font-weight: ${font.weight.bold};
  letter-spacing: 0;
  color: ${color.textSecondary};
`;

export const ResultUnreachable = styled.p`
  margin: 0;
  font-size: ${font.size.base};
  font-weight: ${font.weight.semibold};
  color: ${color.textSecondary};
  word-break: keep-all;
`;

/** 보조 숫자 두 칸. 카드 안 카드가 아니라 면 색 차이로 나눈다(FOUNDATION 4장). */
export const ResultStats = styled.dl`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${space[2]};
  margin: ${space[2]} 0 0;
`;

export const ResultStat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: ${space[3]} ${space[4]};
  border-radius: ${radius.md};
  background: ${color.surfaceMuted};
`;

export const ResultStatLabel = styled.dt`
  font-size: ${font.size.xs};
  color: ${color.textMuted};
  word-break: keep-all;
`;

export const ResultStatValue = styled.dd`
  margin: 0;
  font-family: ${font.dataNumeric};
  font-size: ${font.size.xl};
  font-weight: ${font.weight.bold};
  color: ${color.text};
  ${font.numeric};
  white-space: nowrap;

  ${media.up('mobileWide')} {
    font-size: ${font.size['2xl']};
  }
`;

/* ── 입력 ───────────────────────────────────────────────────────────────── */

export const FieldBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space[2]};
`;

export const FieldLabel = styled.span`
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.textSecondary};
`;

/** 목표 여섯 — 세 칸 두 줄(윗줄 자산 · 아랫줄 배당). */
export const OptionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${space[2]};
`;

export const PresetRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${space[2]};
`;

/**
 * 고르는 칸. 목표는 48px(터치 타깃), 빠른 금액은 40px(스텝퍼 아래 보조 줄).
 * 선택됨 = 브랜드 틴트 면 + 브랜드 테두리 + 굵은 글자. 고르지 않은 칸은 테두리 자리만 투명하게 남겨 기하가 같다.
 */
export const OptionButton = styled.button<{ $compact?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: ${({ $compact }) => ($compact ? CONTROL_HEIGHT.md : CONTROL_HEIGHT.lg)};
  padding: 0 ${space[2]};
  border: 1.5px solid transparent;
  border-radius: ${radius.md};
  background: ${neutralFill};
  color: ${color.textSecondary};
  font-family: inherit;
  font-size: ${({ $compact }) => ($compact ? font.size.sm : font.size.base)};
  font-weight: ${font.weight.semibold};
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color ${motion.fast} ${motion.ease}, border-color ${motion.fast} ${motion.ease},
    color ${motion.fast} ${motion.ease}, ${pressTransition};

  ${pressable}

  &:hover {
    background: ${neutralFillHover};
  }

  &[aria-pressed='true'] {
    border-color: ${color.brand};
    background: ${brandTint};
    color: ${color.brandText};
    font-weight: ${font.weight.bold};
  }
`;

export const Stepper = styled.div`
  display: grid;
  grid-template-columns: ${CONTROL_HEIGHT.lg} minmax(0, 1fr) ${CONTROL_HEIGHT.lg};
  align-items: center;
  min-height: ${CONTROL_HEIGHT.lg};
  padding: ${space[1]};
  border-radius: ${radius.md};
  background: ${neutralFill};
`;

export const StepButton = styled.button`
  display: inline-grid;
  place-items: center;
  width: 100%;
  height: ${CONTROL_HEIGHT.md};
  border: 0;
  border-radius: ${radius.sm};
  /* 면 없이 스텝퍼 줄 위에 선다 — 흰 면(surface·surfaceRaised)은 다크에서 카드보다 밝아 회색 덩어리가 된다(실측). */
  background: transparent;
  color: ${color.text};
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color ${motion.fast} ${motion.ease}, ${pressTransition};

  ${pressable}

  &:hover:not(:disabled) {
    background: ${neutralFillHover};
  }

  &:disabled {
    color: ${color.textMuted};
    cursor: not-allowed;
    opacity: 0.55;
  }
`;

export const StepValue = styled.span`
  font-family: ${font.dataNumeric};
  font-size: ${font.size['2xl']};
  font-weight: ${font.weight.bold};
  color: ${color.text};
  text-align: center;
  ${font.numeric};
`;

/* ── 행동 ───────────────────────────────────────────────────────────────── */

/**
 * 이 화면의 **유일한 채움 버튼**이다(primary 는 화면당 하나). 공용 Button 은 button 요소라
 * 링크(가운데 클릭·새 탭)를 그릴 수 없어 같은 면 규약(gradient-cta + on-brand 글자)을 링크에 입힌다.
 */
export const CtaLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${space[2]};
  min-height: 52px;
  padding: 0 ${space[5]};
  border-radius: ${radius.md};
  background-image: ${color.gradientCta};
  background-size: 160% 160%;
  background-position: 0% 0%;
  color: ${color.onBrand};
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
  text-decoration: none;
  touch-action: manipulation;
  transition: background-position ${motion.base} ${motion.ease}, ${pressTransition};

  ${pressable}

  &:hover {
    background-position: 100% 100%;
  }
`;

export const CtaHint = styled.p`
  margin: calc(-1 * ${space[3]}) 0 0;
  font-size: ${font.size.xs};
  color: ${color.textMuted};
  text-align: center;
  word-break: keep-all;
`;

/* --------------------------------------------------------------------------
 * 🔴 가정 공개 — **접거나 숨기지 마라.** 이 화면의 숫자가 전부 여기서 나온다.
 * 값 셋을 각각 칩으로 끊는다 — 한 문장으로 흘리면 "하나도 안 읽힌다"(2026-08-27 지적).
 * -------------------------------------------------------------------------- */

export const AssumptionNote = styled.aside`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: ${space[2]};
  padding-top: ${space[4]};
  border-top: 1px solid ${color.border};
`;

export const AssumptionLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${space[1]};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.semibold};
  color: ${color.textSecondary};
`;

export const AssumptionChips = styled.ul`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${space[1]};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const AssumptionChip = styled.li`
  padding: 2px ${space[2]};
  border-radius: ${radius.pill};
  background: ${color.surfaceMuted};
  font-size: ${font.size.xs};
  color: ${color.textSecondary};
  white-space: nowrap;

  /* 값만 진하게 — 이름과 값이 같은 무게면 칩이 읽히지 않는다. */
  & > b {
    font-weight: ${font.weight.bold};
    color: ${color.text};
  }
`;
