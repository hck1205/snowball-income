import { useLayoutEffect, type RefObject } from 'react';

/**
 * 지면이 세운 **하단 고정 바의 높이**를 문서 전체에 알리는 CSS 변수. 탭바 높이(`--sb-bottom-nav-height`)와 별개다.
 * 전 라우트 공용 "맨 위로" 버튼(`ScrollTopButton`)이 이 값을 더해 바 **위**로 비켜 선다 — 더하지 않으면
 * 390px 에서 그 버튼이 시뮬레이터 요약 바의 "조건 바꾸기" 위에 겹친다.
 */
export const PAGE_BOTTOM_BAR_HEIGHT_VAR = '--sb-page-bottom-bar-height';

/**
 * `hostRef` 안의 첫 고정 바(요소)의 높이를 재서 위 변수로 발행한다. `active` 가 거짓이 되거나 언마운트되면 지운다.
 * 바 높이는 글자 크기·safe-area 에 따라 달라지므로 숫자를 적지 않고 실측한다(ResizeObserver 로 추종).
 */
export function usePublishBottomBarHeight(hostRef: RefObject<HTMLElement>, active: boolean): void {
  useLayoutEffect(() => {
    if (!active || typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    const bar = hostRef.current?.querySelector('section');
    if (!bar) return undefined;

    const publish = () => root.style.setProperty(PAGE_BOTTOM_BAR_HEIGHT_VAR, `${bar.getBoundingClientRect().height}px`);
    publish();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(publish) : null;
    observer?.observe(bar);

    return () => {
      observer?.disconnect();
      root.style.removeProperty(PAGE_BOTTOM_BAR_HEIGHT_VAR);
    };
  }, [active, hostRef]);
}
