import styled from '@emotion/styled';
import { CONTROL_HEIGHT, TOUCH_TARGET, appHeaderHeight, cardElevation, color, font, media, motion, radius, space } from '@/shared/styles';

/* --------------------------------------------------------------------------
 * 히어로 — 질문 문장 안에 **고른 금액이 박혀 있다.**
 *
 * 금액을 문장 밖 칩에만 두면 "무엇을 묻는 화면인가"와 "지금 무엇을 골랐나"가 두 군데로 갈린다.
 * 제목 한 줄이 둘을 동시에 말하게 한다: "매달 250만원 받으려면, 얼마가 있어야 할까?"
 *
 * 2026-12-14 개편(docs/redesign/BRIEF.md §3 PageHero): 틴트 테두리 상자를 없앴다 — 히어로는 캔버스 위에
 * 제목 · 한 줄 설명 · 고르는 칩만 선다. 칩과 직접 입력은 흰 면(테두리 없음)이고 고른 칩은 브랜드 채움이다.
 * -------------------------------------------------------------------------- */

export const PickerRoot = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space[3]};
  padding: ${space[2]} 0 0;
  scroll-margin-top: calc(${appHeaderHeight} + ${space[4]});
`;

export const Eyebrow = styled.p`
  margin: 0;
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  letter-spacing: 0.02em;
  color: ${color.identityText};
`;

export const Title = styled.h1`
  margin: 0;
  font-size: clamp(${font.size['3xl']}, 3.4vw, 36px);
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.02em;
  line-height: ${font.leading.tight};
  color: ${color.text};
  word-break: keep-all;
`;

/* 문장 속 금액 — 형광펜처럼 밑을 칠한다. 글자색을 바꾸지 않는 이유: 틴트 면 위 컬러 글자는 대비가 보장되지 않는다. */
export const TitleAmount = styled.span`
  ${font.numeric}
  padding: 0 0.12em;
  background: linear-gradient(transparent 58%, ${color.accentAltSubtle} 58%);
  box-shadow: inset 0 -0.18em 0 ${color.accentAltBorder};
`;

export const Lede = styled.p`
  margin: 0;
  max-width: 62ch;
  font-size: ${font.size.base};
  line-height: ${font.leading.relaxed};
  color: ${color.textSecondary};
  word-break: keep-all;
`;

export const ChoiceLabel = styled.p`
  margin: ${space[2]} 0 0;
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.textSecondary};
`;

export const ChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space[2]};
`;

export const AmountChip = styled.button`
  ${font.numeric}
  min-height: ${TOUCH_TARGET};
  padding: 0 ${space[5]};
  ${cardElevation('base')}
  border-radius: ${radius.pill};
  color: ${color.text};
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  cursor: pointer;
  transition: background-color ${motion.fast} ${motion.ease}, border-color ${motion.fast} ${motion.ease},
    transform ${motion.fast} ${motion.ease};

  &:hover {
    border-color: ${color.brandBorder};
  }

  &:active {
    transform: scale(0.97);
  }

  &[aria-pressed='true'] {
    border-color: ${color.brand};
    background: ${color.brand};
    color: ${color.onBrand};
  }
`;

export const CustomForm = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space[2]};
`;

export const CustomField = styled.label`
  display: inline-flex;
  align-items: center;
  gap: ${space[2]};
  min-height: ${TOUCH_TARGET};
  padding: 0 ${space[4]};
  ${cardElevation('base')}
  border-radius: ${radius.pill};
  color: ${color.textSecondary};
  font-size: ${font.size.sm};

  &:focus-within {
    border-color: ${color.brand};
    box-shadow: ${color.focusShadow};
  }

  input {
    ${font.numeric}
    width: 6ch;
    border: 0;
    outline: none;
    background: transparent;
    color: ${color.text};
    font-size: ${font.size.md};
    font-weight: ${font.weight.bold};
    text-align: right;
  }
`;

export const CustomApply = styled.button`
  min-height: ${CONTROL_HEIGHT.lg};
  padding: 0 ${space[5]};
  border: 0;
  border-radius: ${radius.pill};
  background: color-mix(in srgb, ${color.brand} 12%, transparent);
  color: ${color.brandText};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  cursor: pointer;
  transition: background-color ${motion.fast} ${motion.ease};

  &:hover {
    background: color-mix(in srgb, ${color.brand} 18%, transparent);
  }
`;

export const CustomHint = styled.span<{ $invalid: boolean }>`
  font-size: ${font.size.sm};
  color: ${({ $invalid }) => ($invalid ? color.danger : color.textMuted)};

  ${media.down('mobile')} {
    flex-basis: 100%;
  }
`;
