import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import BottomTabBar from './BottomTabBar';
import { BOTTOM_TABS, BOTTOM_TAB_COPY, isBottomTabActive } from './BottomTabBar.utils';

/**
 * **하단 탭바 계약**(2026-12-13 전면 개편 — ≤1023 의 주 내비).
 *
 * 여기서 잠그는 것은 사용자가 기대는 것들이다: 다섯 칸이 정해진 순서로 있다 · 네 칸은 진짜 링크다 ·
 * 지금 있는 구역의 칸이 색이 아닌 단서(`aria-current`)로도 읽힌다 · "전체"는 목적지가 아니라 시트를
 * 여는 버튼이다.
 *
 * 배치(화면 아래 고정 · 56px · safe-area · ≥1024 에서 숨김)는 jsdom 이 `@media` 와 레이아웃을 평가하지
 * 않아 여기서 잡히지 않는다 — 실브라우저 실측 몫이다(`tools/dev/uiprobe.mjs`).
 */
function LocationProbe() {
  const { pathname } = useLocation();
  return <output data-testid="pathname">{pathname}</output>;
}

const renderTabBar = (initialPath = '/', props: Partial<Parameters<typeof BottomTabBar>[0]> = {}) => {
  const onOpenMenu = vi.fn();
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <LocationProbe />
              <BottomTabBar menuId="menu-sheet" isMenuOpen={false} onOpenMenu={onOpenMenu} {...props} />
            </>
          }
        />
      </Routes>
    </MemoryRouter>
  );
  return { onOpenMenu, nav: screen.getByRole('navigation', { name: BOTTOM_TAB_COPY.navLabel }) };
};

describe('BottomTabBar', () => {
  it('이름 붙은 nav 랜드마크 하나에 다섯 칸이 홈 · 계산기 · 종목 · 캘린더 · 전체 순으로 선다', () => {
    const { nav } = renderTabBar();

    const cells = within(nav).getAllByRole('listitem');
    expect(cells.map((cell) => cell.textContent)).toEqual(['홈', '계산기', '종목', '캘린더', '전체']);
  });

  it('네 칸은 링크이고 약속한 주소로 간다 (새 탭 열기·주소 복사가 되는 진짜 링크)', () => {
    const { nav } = renderTabBar();

    expect(within(nav).getByRole('link', { name: '홈' })).toHaveAttribute('href', '/');
    expect(within(nav).getByRole('link', { name: '계산기' })).toHaveAttribute('href', '/simulator');
    expect(within(nav).getByRole('link', { name: '종목' })).toHaveAttribute('href', '/ticker/all');
    expect(within(nav).getByRole('link', { name: '캘린더' })).toHaveAttribute('href', '/dividend/calendar');
  });

  it('칸을 누르면 그 화면으로 옮겨 가고 그 칸이 현재 위치가 된다', async () => {
    const user = userEvent.setup();
    const { nav } = renderTabBar('/');

    expect(within(nav).getByRole('link', { name: '홈' })).toHaveAttribute('aria-current', 'page');

    await user.click(within(nav).getByRole('link', { name: '계산기' }));

    expect(screen.getByTestId('pathname')).toHaveTextContent('/simulator');
    expect(within(nav).getByRole('link', { name: '계산기' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: '홈' })).not.toHaveAttribute('aria-current');
  });

  it('현재 위치인 칸은 언제나 하나 이하다 — 홈이 모든 화면에서 켜지지 않는다', () => {
    const { nav } = renderTabBar('/dividend/calendar');

    const current = within(nav)
      .getAllByRole('link')
      .filter((link) => link.hasAttribute('aria-current'));
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAccessibleName('캘린더');
  });

  it('구역 안쪽 화면에서는 그 구역의 칸이 켜진다 — 주소가 같지 않으므로 page 가 아니라 true 다', () => {
    const { nav } = renderTabBar('/ticker/schd');

    expect(within(nav).getByRole('link', { name: '종목' })).toHaveAttribute('aria-current', 'true');
  });

  it('탭에 없는 화면에서는 어느 칸도 켜지지 않는다 (거짓 위치를 말하지 않는다)', () => {
    const { nav } = renderTabBar('/community/board');

    for (const link of within(nav).getAllByRole('link')) {
      expect(link).not.toHaveAttribute('aria-current');
    }
  });

  it('"전체"는 링크가 아니라 시트를 여는 버튼이다 — 눌러도 화면을 옮기지 않는다', async () => {
    const user = userEvent.setup();
    const { nav, onOpenMenu } = renderTabBar('/simulator');

    expect(within(nav).queryByRole('link', { name: '전체' })).not.toBeInTheDocument();
    const all = within(nav).getByRole('button', { name: '전체' });
    expect(all).toHaveAttribute('aria-haspopup', 'dialog');
    expect(all).toHaveAttribute('aria-expanded', 'false');

    await user.click(all);

    expect(onOpenMenu).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('pathname')).toHaveTextContent('/simulator');
  });

  it('시트가 열려 있으면 "전체"가 열림 상태와 짝이 되는 시트를 말한다', () => {
    const { nav } = renderTabBar('/', { isMenuOpen: true });

    const all = within(nav).getByRole('button', { name: '전체' });
    expect(all).toHaveAttribute('aria-expanded', 'true');
    expect(all).toHaveAttribute('aria-controls', 'menu-sheet');
  });

  it('키보드로 다섯 칸을 순서대로 지난다', async () => {
    const user = userEvent.setup();
    const { nav } = renderTabBar();

    const order = ['홈', '계산기', '종목', '캘린더', '전체'];
    for (const name of order) {
      await user.tab();
      expect(within(nav).getByRole(name === '전체' ? 'button' : 'link', { name })).toHaveFocus();
    }
  });
});

describe('isBottomTabActive — 탭은 구역을 말한다', () => {
  const tab = (id: (typeof BOTTOM_TABS)[number]['id']) => BOTTOM_TABS.find((item) => item.id === id)!;

  it('홈은 정확히 / 일 때만이다', () => {
    expect(isBottomTabActive(tab('home'), '/')).toBe(true);
    expect(isBottomTabActive(tab('home'), '/simulator')).toBe(false);
  });

  it('종목은 /ticker 아래 전부 — 단 내 자산계획 묶음의 ETF 조합 짜기는 뺀다', () => {
    expect(isBottomTabActive(tab('ticker'), '/ticker/all')).toBe(true);
    expect(isBottomTabActive(tab('ticker'), '/ticker/schd')).toBe(true);
    expect(isBottomTabActive(tab('ticker'), '/ticker/compare')).toBe(true);
    expect(isBottomTabActive(tab('ticker'), '/ticker/overlap')).toBe(false);
  });

  it('캘린더는 캘린더 묶음의 어느 화면에서든 켜진다', () => {
    expect(isBottomTabActive(tab('calendar'), '/dividend/calendar')).toBe(true);
    expect(isBottomTabActive(tab('calendar'), '/market/us-calendar')).toBe(true);
    expect(isBottomTabActive(tab('calendar'), '/dividend/portfolio')).toBe(false);
  });

  it('계산기는 /simulator 와 그 아래다', () => {
    expect(isBottomTabActive(tab('simulator'), '/simulator')).toBe(true);
    expect(isBottomTabActive(tab('simulator'), '/')).toBe(false);
  });
});
