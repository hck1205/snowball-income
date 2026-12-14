import { useLayoutEffect, type RefObject } from 'react';

/**
 * 전 라우트 공용 "맨 위로" 버튼(`ScrollTopButton`)이 더해 읽는 **지면 하단 고정 바 높이** 변수.
 * 이름은 시뮬레이터(`pages/Main/hooks/interaction/usePublishBottomBarHeight.ts`)와 같아야 한다 —
 * 페이지 폴더끼리 import 는 금지라 같은 일을 이 지면 몫으로 따로 둔다.
 */
const PAGE_BOTTOM_BAR_HEIGHT_VAR = '--sb-page-bottom-bar-height';

/**
 * `hostRef` 안 첫 `section`(StickySummaryBar 의 바)의 높이를 재서 발행한다. 바가 숨는 폭(981px 이상)에서는
 * 높이가 0 으로 재진다. 언마운트하면 지운다 — 다른 라우트에 값이 남으면 버튼이 엉뚱하게 떠 있다.
 */
export function usePublishBottomBarHeight(hostRef: RefObject<HTMLElement>): void {
  useLayoutEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    const bar = hostRef.current?.querySelector('section');
    if (!bar) return undefined;

    const publish = () => root.style.setProperty(PAGE_BOTTOM_BAR_HEIGHT_VAR, `${bar.getBoundingClientRect().height}px`);
    publish();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(publish) : null;
    observer?.observe(bar);
    window.addEventListener('resize', publish);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', publish);
      root.style.removeProperty(PAGE_BOTTOM_BAR_HEIGHT_VAR);
    };
  }, [hostRef]);
}
