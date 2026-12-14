import { useEffect, useState } from 'react';
import { BREAKPOINT } from '@/shared/styles';

/**
 * 시뮬레이터 **2단 배치가 켜지는 폭**(981px 이상).
 *
 * 🔴 공용 `CalculatorSplit` 의 `media.up('layout')` 과 **같은 경계**다 — 둘이 어긋나면 CSS 는 2단 격자를
 * 그리는데 JS 는 왼쪽 패널을 만들지 않아(또는 그 반대) 결과가 320px 칸에 갇힌다. 그래서 숫자를 다시 적지 않고
 * 같은 토큰(`BREAKPOINT.layout`)에서 만든다.
 */
export const SPLIT_LAYOUT_QUERY = `(min-width: ${BREAKPOINT.layout + 1}px)`;

const matchesSplitLayout = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia(SPLIT_LAYOUT_QUERY).matches;

/**
 * 지금 2단(좌 조건 · 우 결과)인가.
 *
 * - 참(981px 이상): 투자 조건 패널이 **왼쪽에 상시** 선다. 설정 드로어는 열리지 않는다.
 * - 거짓(980px 이하): 결과가 본문이고, 조건은 바텀시트(설정 드로어)로 연다. 아래에 요약 바가 붙는다.
 *
 * 초기값을 렌더 중에 동기로 잡는다 — 첫 페인트에 드로어 모드로 그렸다가 2단으로 튀는 깜빡임을 없앤다.
 * `matchMedia` 가 없는 환경(구형·테스트)에서는 **1단**으로 떨어진다(드로어 경로는 어느 폭에서도 동작한다).
 */
export function useSplitLayout(): boolean {
  const [isSplit, setIsSplit] = useState(matchesSplitLayout);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;

    const query = window.matchMedia(SPLIT_LAYOUT_QUERY);
    const sync = () => setIsSplit(query.matches);

    sync();
    // 구형 Safari(<14)에는 addEventListener 가 없다 — 옵셔널 호출이라 리사이즈 추종만 빠진다.
    query.addEventListener?.('change', sync);

    return () => query.removeEventListener?.('change', sync);
  }, []);

  return isSplit;
}
