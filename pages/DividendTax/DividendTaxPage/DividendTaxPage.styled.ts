import styled from '@emotion/styled';
import { CalculatorAside, CalculatorFormGrid, CalculatorMain, CalculatorSplit } from '@/components/common';
import { CARD_RADIUS, appHeaderHeight, cardElevation, color, font, media, radius, space } from '@/shared/styles';

/**
 * 세금 계산기(2026-11-12 · 2026-11-13 컴포넌트 분리 · 2026-12-14 UI/UX 개편 — docs/redesign/BRIEF.md §1-2).
 *
 * 배치는 시뮬레이터와 같은 **좌 입력 · 우 결과** 2단이다(공용 `CalculatorSplit`, 981px 이상).
 * 결과 쪽은 둘로 나눴다 — 핵심 숫자 카드(kpi)와 그 아래 자세한 비교(detail).
 *   PC        : [조건 | 핵심 숫자]  [조건 | 계좌 비교 · 공유 · 근거]   (조건 패널은 두 줄을 가로질러 sticky)
 *   모바일·태블릿 : 핵심 숫자 → 조건 → 계좌 비교 · 공유 · 근거          (문서 순서 그대로 1단)
 * 그래서 좁은 폭에서도 첫 화면에 답(큰 숫자)이 먼저 보이고, 조건은 바로 그 아래에서 바꾼다.
 * 영역 이름은 2단 구간에서만 준다 — 1단에서 이름만 있고 템플릿이 없으면 암묵 격자가 생겨 칸이 엉뚱하게 선다.
 */
export const PageColumn = styled.div`
  display: grid;
  gap: clamp(20px, 3vw, 32px);
  width: 100%;
  min-width: 0;
  padding-bottom: ${space[7]};
`;

export const TaxSplit = styled(CalculatorSplit)`
  ${media.up('layout')} {
    grid-template-areas:
      'aside kpi'
      'aside detail';
    grid-template-rows: auto 1fr;
  }
`;

export const TaxAside = styled(CalculatorAside)`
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

/** 조건 카드 — 제목 줄(아이콘 타일 + 제목) 아래 입력 칸. */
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

/** 공유 줄 — 결과 아래 흰 카드 한 장. */
export const ShareCard = styled.div`
  padding: ${space[4]} clamp(18px, 2.2vw, 24px);
  ${cardElevation('base')}
  border-radius: ${CARD_RADIUS};
`;

/** 근거·면책 — 카드에서 틴트를 뺀 부속 면. */
export const Footnotes = styled.div`
  display: grid;
  gap: ${space[2]};
  padding: ${space[4]};
  border-radius: ${radius.md};
  background: ${color.surfaceSunken};
`;
