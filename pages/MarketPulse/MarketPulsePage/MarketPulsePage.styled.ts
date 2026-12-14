import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, TOUCH_TARGET, appHeaderHeight, cardElevation, color, font, media, motion, radius, space } from '@/shared/styles';

export const PageBody = styled.div`
  display: grid;
  gap: clamp(28px, 4vw, 44px);
  padding-block: ${space[6]} ${space[10]};
`;

/**
 * 🔴 화면 성격을 규정하는 고지. 히어로 바로 아래, 어느 지표보다 먼저 읽힌다.
 * 2026-12-14 개편: 테두리 상자 → 가라앉은 면 + 안내 아이콘(장식). 글자가 뜻을 진다.
 */
export const Disclaimer = styled.p`
  display: flex;
  align-items: flex-start;
  gap: ${space[2]};
  margin: 0;
  padding: ${space[4]};
  border-radius: ${radius.lg};
  background: ${color.surfaceSunken};
  font-size: ${font.size.sm};
  line-height: 1.7;
  color: ${color.textSecondary};

  svg {
    flex: none;
    margin-top: 0.3em;
    color: ${color.textMuted};
  }
`;

/** 축 묶음 — 머리는 공용 SectionHeader(아이콘 타일 + 축 이름 + 한 줄 설명)가 그린다. */
export const AxisSection = styled.section`
  display: grid;
  gap: ${space[4]};
  min-width: 0;
`;

/**
 * 카드 목록.
 *
 * 🔴 **한 줄에 하나씩**이다(2026-08-09 사용자 지시). 종전에는 폭에 따라 2~3열로 깔렸는데,
 *    그러면 그래프가 손톱만 해져서 축 눈금도 기준선 라벨도 넣을 자리가 없었다 — 결국 어느
 *    카드도 제대로 읽히지 않았다. 전폭을 주면 축과 기준선이 들어가고, 그것이 이 화면의
 *    핵심 정보다(설명에서 말한 숫자를 그림에서 눈으로 대조할 수 있다).
 * ⚠ 대가는 세로 길이다. 그래서 축 묶음 머리에 축 이름이 서고, 카드마다 설명은 접혀 있다.
 */
export const CardGrid = styled.div`
  display: grid;
  gap: ${space[5]};
  grid-template-columns: 1fr;
`;

/* 범례도 카드다(2026-12-14) — 테두리 대신 본문 카드 면. 요약의 "구간 읽는 법 보기"가 여기로 건너온다. */
export const LegendBox = styled.section`
  ${cardElevation('base')};
  display: grid;
  gap: ${space[3]};
  padding: clamp(${space[4]}, 2.4vw, ${space[6]});
  border-radius: ${CARD_RADIUS};
  scroll-margin-top: calc(${appHeaderHeight} + ${space[4]});
`;

export const LegendTitle = styled.h2`
  margin: 0;
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
  color: ${color.text};
`;

export const LegendBody = styled.p`
  margin: 0;
  font-size: ${font.size.sm};
  line-height: 1.7;
  color: ${color.textSecondary};
`;

export const StatusBox = styled.div`
  display: grid;
  gap: ${space[3]};
  justify-items: center;
  padding: ${space[10]} ${space[4]};
  ${cardElevation('base')};
  border-radius: ${CARD_RADIUS};
  text-align: center;
  color: ${color.textSecondary};
`;

/** 네 단계 범례 — 색 칩 + 이름 + 한 줄 풀이. */
export const LegendLevels = styled.ul`
  display: grid;
  gap: ${space[2]};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const LegendLevel = styled.li`
  display: flex;
  align-items: baseline;
  gap: ${space[3]};
  font-size: ${font.size.base};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
`;

export const LegendChip = styled.span<{ $tone: 'accent' | 'neutral' | 'warning' | 'danger' }>`
  flex: none;
  min-width: 48px;
  padding: 2px ${space[3]};
  border: 1px solid
    ${(props) =>
      props.$tone === 'accent'
        ? color.accentBorder
        : props.$tone === 'warning'
          ? color.warning
          : props.$tone === 'danger'
            ? color.danger
            : color.border};
  border-radius: ${radius.pill};
  background: ${(props) =>
    props.$tone === 'accent'
      ? color.accentSubtle
      : props.$tone === 'warning'
        ? color.warningSurface
        : props.$tone === 'danger'
          ? color.dangerSurface
          : color.surface};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.bold};
  color: ${color.text};
  text-align: center;
`;

/** 🔴 지우지 마라 — 이 척도가 매매 신호가 아니라는 선을 긋는 문장이다. */
export const LegendCaution = styled.p`
  margin: 0;
  font-size: ${font.size.xs};
  line-height: 1.7;
  color: ${color.textMuted};
`;

/* ── 시뮬레이터 넛지(연결⑤) ─────────────────────────────────────────────────── */

/**
 * 시장 온도를 본 사용자를 시뮬레이터로 잇는다(기획서 연결⑤).
 *
 * ⚠ 카드처럼 채도 면을 크게 깔지 않는다 — 이 화면의 색은 지표 구간(안정·주의·경계)을 뜻하고,
 *   넛지가 브랜드색 면을 넓게 쓰면 그 척도와 섞여 읽힌다. 흰 카드 + 아이콘 타일 + 버튼 하나로 존재를 알린다.
 * 넓은 폭(760+)에서는 [타일 · 글 · 버튼] 한 줄, 좁은 폭에서는 위에서 아래로 쌓인다.
 */
export const NudgeBox = styled.section`
  ${cardElevation('base')};
  display: grid;
  gap: ${space[3]};
  justify-items: start;
  padding: clamp(${space[4]}, 2.4vw, ${space[6]});
  border-radius: ${CARD_RADIUS};

  ${media.up('tabletSm')} {
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: ${space[5]};
  }
`;

export const NudgeText = styled.div`
  display: grid;
  gap: ${space[2]};
`;

export const NudgeTitle = styled.h2`
  margin: 0;
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
  color: ${color.text};
`;

export const NudgeBody = styled.p`
  margin: 0;
  font-size: ${font.size.base};
  line-height: 1.7;
  color: ${color.textSecondary};
`;

export const NudgeCta = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${space[1]};
  min-height: ${TOUCH_TARGET};
  padding: 0 ${space[5]};
  border-radius: ${radius.md};
  background: ${color.brand};
  color: ${color.onBrand};
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  text-decoration: none;
  white-space: nowrap;
  transition: background-color ${motion.fast} ${motion.ease};

  &:hover {
    background: ${color.brandHover};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }
`;

/* ── 맨 위 구간 요약(2026-12-14 개편) ────────────────────────────────────────── */

/** 화면의 주역 카드(raised — 화면당 하나). 네 칸 = 네 구간. */
export const SummaryCard = styled.div`
  ${cardElevation('raised')};
  display: grid;
  gap: ${space[3]};
  padding: clamp(${space[4]}, 2.4vw, ${space[6]});
  border-radius: ${CARD_RADIUS};
`;

/** 좁은 폭 2열, 760 이상 4열. */
export const SummaryGrid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${space[2]};
  margin: 0;
  padding: 0;
  list-style: none;

  ${media.up('tabletSm')} {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: ${space[3]};
  }
`;

/** 카드 안 칸 — 카드 안 카드 금지라 면 색 차이로만 가른다. 0개 칸은 한 단 흐리게(글자 0 이 함께 말한다). */
export const SummaryTile = styled.li<{ $muted: boolean }>`
  display: grid;
  justify-items: start;
  gap: ${space[2]};
  padding: ${space[3]} ${space[4]};
  border-radius: ${radius.md};
  background: ${color.surfaceMuted};
  opacity: ${(props) => (props.$muted ? 0.6 : 1)};
`;

/** 센 수 — 숫자 서체, 본문색(숫자에 액센트 금지). */
export const SummaryCount = styled.strong`
  font-family: ${font.dataNumeric};
  font-size: ${font.size['4xl']};
  font-weight: ${font.weight.bold};
  line-height: 1.1;
  color: ${color.text};
  font-variant-numeric: tabular-nums;

  small {
    margin-left: 2px;
    font-family: ${font.sans};
    font-size: ${font.size.base};
    font-weight: ${font.weight.semibold};
    color: ${color.textSecondary};
  }
`;

export const SummaryLegendLink = styled.a`
  justify-self: start;
  display: inline-flex;
  align-items: center;
  min-height: ${TOUCH_TARGET};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.brandText};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;
