import { memo } from 'react';
import { Global } from '@emotion/react';
import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { ICON } from '@/shared/styles';
import type { BottomTabBarProps } from './BottomTabBar.types';
import { BOTTOM_TABS, BOTTOM_TAB_COPY, isBottomTabActive } from './BottomTabBar.utils';
import { TabBarRoot, TabButton, TabItem, TabLabel, TabLink, TabList, bottomTabBarGlobalStyle } from './BottomTabBar.styled';

/**
 * 하단 탭바 — **≤1023 의 주 내비**(2026-12-13 전면 개편, `docs/redesign/BRIEF.md` §1-3 "엄지로 닿는다").
 *
 *   홈 · 계산기 · 종목 · 캘린더 · 전체
 *
 * 종전 좁은 폭 내비는 왼쪽 위 햄버거 → 서랍 하나였다. 자주 가는 화면(계산기·종목·캘린더)까지
 * 두 번 눌러야 했고, 버튼이 한 손으로 쥔 엄지가 닿지 않는 자리에 있었다. 탭바는 그 셋을 한 번에,
 * 엄지 자리에서 준다. 나머지 목적지 전부는 다섯째 "전체"가 여는 시트(`components/NavDrawer`)에 있다.
 *
 * ## 계약
 * - `<nav aria-label>` 랜드마크 하나. 헤더의 '주요 메뉴'와 이름이 달라 랜드마크 목록에서 구분된다.
 * - 목적지 넷은 **링크**다(새 탭 열기·주소 복사가 된다). 현재 구역의 탭에 `aria-current` 를 준다 —
 *   주소가 정확히 같으면 `page`, 그 구역의 안쪽 화면이면 `true`(헤더의 접힌 묶음 트리거와 같은 규칙).
 * - "전체"는 **버튼**이다(목적지가 없다). `aria-haspopup="dialog"` + `aria-expanded` + `aria-controls`.
 * - 현재 위치는 색 + 굵기 + 막대로 말한다(색 단독 금지 — `BottomTabBar.styled.ts`).
 *
 * ## 이 컴포넌트가 문서에 내보내는 것
 * `--sb-bottom-nav-height` 와 body 아래 여백(`bottomTabBarGlobalStyle`). 화면 아래에 고정되는
 * 다른 요소는 그 변수를 `bottom` 에 더해야 한다 — 규약 전문은 `docs/redesign/SHELL.md`.
 *
 * ⚠ 넓은 폭(≥1024)에서는 CSS 로 숨는다. DOM 에는 남지만 `display: none` 이라 접근성 트리·탭 순서에
 *   들어가지 않는다. 폭을 JS 로 물어 마운트를 가르지 않는 이유: 첫 페인트에서 한 프레임 깜빡인다.
 * ⚠ Router 컨텍스트 안에서만 렌더할 것(링크·useLocation) — 호출부(`AppHeader`)가 가드한다.
 */
function BottomTabBarComponent({ menuId, isMenuOpen, onOpenMenu }: BottomTabBarProps) {
  const { pathname } = useLocation();

  return (
    <>
      <Global styles={bottomTabBarGlobalStyle} />
      <TabBarRoot aria-label={BOTTOM_TAB_COPY.navLabel}>
        <TabList>
          {BOTTOM_TABS.map((tab) => {
            const { id, to, label, Icon } = tab;
            /* 주소가 정확히 같으면 page, 그 구역의 안쪽 화면이면 true — 이 링크가 가리키는 문서가
               지금 문서인지와 "이 구역 안에 있다"를 구분해 말한다. */
            const isActive = isBottomTabActive(tab, pathname);
            const ariaCurrent = isActive ? (pathname === to ? 'page' : 'true') : undefined;
            return (
              <TabItem key={id}>
                <TabLink to={to} aria-current={ariaCurrent}>
                  <Icon size={ICON.xxl} strokeWidth={1.8} aria-hidden focusable={false} />
                  <TabLabel>{label}</TabLabel>
                </TabLink>
              </TabItem>
            );
          })}
          <TabItem>
            <TabButton
              type="button"
              aria-haspopup="dialog"
              aria-expanded={isMenuOpen}
              /* 시트는 열렸을 때만 DOM 에 있다 — 없는 id 를 가리키지 않는다. */
              aria-controls={isMenuOpen ? menuId : undefined}
              onClick={onOpenMenu}
            >
              <Menu size={ICON.xxl} strokeWidth={1.8} aria-hidden focusable={false} />
              <TabLabel>{BOTTOM_TAB_COPY.all}</TabLabel>
            </TabButton>
          </TabItem>
        </TabList>
      </TabBarRoot>
    </>
  );
}

const BottomTabBar = memo(BottomTabBarComponent);

export default BottomTabBar;
