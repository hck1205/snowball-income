import type { StickySummaryBarProps } from './StickySummaryBar.types';
import { BarAction, BarHint, BarLabel, BarRoot, BarSpacer, BarText, BarValue } from './StickySummaryBar.styled';

/**
 * 하단 고정 요약 바 — 모바일에서 **결과 요약을 아래에 고정**하고 주 행동을 엄지 자리에 둔다
 * (2026-12-13 개편, docs/redesign/BRIEF.md §1-2·§1-3).
 *
 * 구성: [숫자 이름 / **대표 숫자 하나** / 한 줄 보조]  [주 행동 버튼]
 *
 * - 하단 탭바가 있으면 그 **위**에 선다(탭바 높이를 스스로 더한다).
 * - 바가 덮는 만큼의 자리지킴이를 함께 그려 본문 마지막 줄이 가려지지 않는다 — 그래서 이 컴포넌트는
 *   **페이지 본문의 맨 끝**에 둔다.
 * - 기본은 좁은 폭(980px 이하)에서만 보인다. PC 는 결과가 옆 단에 늘 보인다.
 */
export default function StickySummaryBar({
  ariaLabel,
  label,
  value,
  hint,
  action,
  visibility = 'compact',
  className
}: StickySummaryBarProps) {
  return (
    <>
      <BarSpacer $visibility={visibility} aria-hidden="true" />
      <BarRoot $visibility={visibility} aria-label={ariaLabel} className={className}>
        <BarText>
          <BarLabel>{label}</BarLabel>
          <BarValue>{value}</BarValue>
          {hint ? <BarHint>{hint}</BarHint> : null}
        </BarText>
        {action ? <BarAction>{action}</BarAction> : null}
      </BarRoot>
    </>
  );
}
