import type { ReactNode } from 'react';

/**
 * 언제 보이는가.
 * - `compact`(기본) : 2단이 1단으로 접히는 폭(980px 이하)에서만. PC 는 결과가 옆에 늘 보이므로 필요 없다.
 * - `always`        : 모든 폭.
 */
export type StickySummaryBarVisibility = 'compact' | 'always';

export type StickySummaryBarProps = {
  /** 이 바가 무엇인지 — 보조기기용 영역 이름(예: "계산 결과 요약"). */
  ariaLabel: string;
  /** 숫자의 이름(예: "20년 뒤 월 배당"). */
  label: ReactNode;
  /** 대표 숫자 하나(예: "126만원"). 🔴 accent 색을 입히지 마라 — 금액은 본문색이다. */
  value: ReactNode;
  /** 숫자 아래 한 줄 보조(예: "월 50만원 · 20년"). */
  hint?: ReactNode;
  /** 오른쪽 주 행동(보통 `Button variant="primary"` 하나 — 예: "조건 바꾸기"). */
  action?: ReactNode;
  visibility?: StickySummaryBarVisibility;
  className?: string;
};
