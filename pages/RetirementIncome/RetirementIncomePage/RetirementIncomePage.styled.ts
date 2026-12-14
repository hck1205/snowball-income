import styled from '@emotion/styled';
import { CalculatorAside, CalculatorFormGrid, CalculatorMain, CalculatorSplit } from '@/components/common';
import { CARD_RADIUS, appHeaderHeight, cardElevation, color, font, media, radius, space } from '@/shared/styles';

/**
 * 은퇴 후 월 소득(2026-11-13 · 같은 날 컴포넌트 분리 · 2026-12-14 UI/UX 개편 — docs/redesign/BRIEF.md §1-2).
 *
 * 세금 계산기와 같은 **좌 입력 · 우 결과** 2단(공용 `CalculatorSplit`, 981px 이상)이다.
 *   PC        : [조건 | 핵심 숫자]  [조건 | 나이별 월 소득 · 건강보험 · 전제]   (조건 패널은 두 줄을 가로질러 sticky)
 *   모바일·태블릿 : 핵심 숫자 → 조건 → 나이별 월 소득 · 건강보험 · 전제          (문서 순서 그대로 1단)
 * 영역 이름은 2단 구간에서만 준다 — 1단에서 이름만 있고 템플릿이 없으면 암묵 격자가 생긴다.
 */
export const PageColumn = styled.div`
  display: grid;
  gap: clamp(20px, 3vw, 32px);
  width: 100%;
  min-width: 0;
  padding-bottom: ${space[7]};
`;

export const RetireSplit = styled(CalculatorSplit)`
  ${media.up('layout')} {
    grid-template-areas:
      'aside kpi'
      'aside detail';
    grid-template-rows: auto 1fr;
  }
`;

export const RetireAside = styled(CalculatorAside)`
  ${media.up('layout')} {
    grid-area: aside;
  }
`;

export const KpiArea = styled(CalculatorMain)`
  ${media.up('layout')} {
    grid-area: kpi;
  }
`;

export const DetailArea = styled(CalculatorMain)`
  ${media.up('layout')} {
    grid-area: detail;
  }
`;

/** 핵심 숫자 카드 줄 — 칸 폭 240px 이상이면 나란히. */
export const KpiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: clamp(12px, 1.6vw, 16px);
`;

export const KpiCard = styled.section`
  display: grid;
  align-content: start;
  gap: ${space[2]};
  padding: clamp(16px, 2vw, 20px);
  ${cardElevation('base')}
  border-radius: ${CARD_RADIUS};
  min-width: 0;
`;

export const KpiHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[2]};
  min-width: 0;
`;

export const KpiLabel = styled.h2`
  margin: 0;
  min-width: 0;
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  line-height: ${font.leading.snug};
  color: ${color.textSecondary};
`;

export const KpiValue = styled.strong`
  margin-top: ${space[1]};
  font-size: clamp(${font.size['3xl']}, 3vw, ${font.size['5xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: ${color.text};
  ${font.numeric};
`;

/**
 * 목표 대비 — 모자람/여유는 글자로 말한다(색은 보조). 모자람은 주의 면(danger 틴트) + 본문색 글자 —
 * hippo 의 액센트(민트)는 "성장"으로 읽혀 부족을 말하는 데 쓰면 거꾸로 읽힌다.
 */
export const KpiGap = styled.span<{ $tone: 'short' | 'ok' }>`
  justify-self: start;
  padding: 2px ${space[3]};
  border-radius: ${radius.pill};
  background: ${({ $tone }) => ($tone === 'short' ? color.dangerSurface : `color-mix(in srgb, ${color.brand} 12%, transparent)`)};
  color: ${({ $tone }) => ($tone === 'short' ? color.text : color.brandText)};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.bold};
  ${font.numeric};
`;

/** 조건 카드 — 제목 줄(아이콘 타일 + 제목) 아래 입력 묶음. */
export const ConditionCard = styled.form`
  display: grid;
  gap: ${space[4]};
  padding: clamp(18px, 2.2vw, 24px);
  ${cardElevation('base')}
  border-radius: ${CARD_RADIUS};
  scroll-margin-top: calc(${appHeaderHeight} + ${space[4]});
`;

export const ConditionHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[3]};
`;

export const ConditionTitle = styled.h2`
  margin: 0;
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
  letter-spacing: -0.02em;
  color: ${color.text};
`;

/** 왼쪽 패널(320~400px) 안에서는 1열 — 공용 격자는 640px 이상에서 2열이라 좁은 패널에서 칸이 눌린다. */
export const ConditionGrid = styled(CalculatorFormGrid)`
  ${media.up('layout')} {
    grid-template-columns: minmax(0, 1fr);
  }
`;

/** 입력 묶음 제목 — 두 열을 가로지르고, 첫 묶음이 아니면 위에 구분선. */
export const GroupTitle = styled.h3`
  grid-column: 1 / -1;
  margin: 0;
  padding-top: ${space[1]};
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  color: ${color.text};

  &:not(:first-of-type) {
    margin-top: ${space[2]};
    padding-top: ${space[4]};
    border-top: 1px solid ${color.border};
  }
`;

export const Footnotes = styled.ul`
  display: grid;
  gap: ${space[2]};
  margin: 0;
  padding: ${space[4]} ${space[4]} ${space[4]} ${space[6]};
  border-radius: ${radius.md};
  background: ${color.surfaceSunken};
  font-size: ${font.size.sm};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
`;
