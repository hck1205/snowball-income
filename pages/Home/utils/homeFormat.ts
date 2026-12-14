/**
 * 첫 화면(`/`)의 금액·비율 표기 — 히어로 계산(`QuickCalc`)과 목표 카드(`GoalPicker`)가 함께 쓴다.
 *
 * 🔴 두 자리가 같은 금액을 다르게 적으면 바로 위아래에서 숫자가 어긋나 보인다. 그래서 표기를
 *   한 곳에 둔다(원래 `GoalPicker.utils` 안의 비공개 함수였다 — 2026-12-14 히어로 계산이 생기며 옮겼다).
 * ⚠ 계산은 하지 않는다. 계산은 `shared/lib/goalPlan` 의 몫이고 여기는 글자만 만든다.
 */

/** 만 원 단위. `1_000_000` → `월 100만원`. ⚠ `만 원` 을 띄우지 않는다 — 한 글자가 줄바꿈을 부른다. */
export const formatManwon = (won: number): string => `월 ${formatManwonAmount(won)}`;

/** 만 원 단위 금액만. `1_000_000` → `100만원`. 앞에 "월"이 이미 붙은 자리(스텝퍼 값)가 쓴다. */
export const formatManwonAmount = (won: number): string => `${Math.round(won / 10_000).toLocaleString('ko-KR')}만원`;

/**
 * 억 단위 한 자리. `355_000_000` → `3.6억 원`.
 * ⚠ 반올림해서 `.0` 이 되면 소수점을 떼어 낸다(`3.0억` 은 사람이 쓰지 않는 표기다).
 */
export const formatEok = (won: number): string => {
  const eok = Math.round((won / 100_000_000) * 10) / 10;
  return `${Number.isInteger(eok) ? eok : eok.toFixed(1)}억 원`;
};

/** `0.154` → `15.4%`. 소수 한 자리까지, 딱 떨어지면 소수점을 떼어 낸다. */
export const formatPercent = (rate: number): string => `${Math.round(rate * 1000) / 10}%`;
