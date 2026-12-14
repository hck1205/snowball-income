import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { buildNavTree } from '@/components/PrimaryNav';
import { COMMUNITY_COPY } from '@/shared/constants/community';
import { NavDrawer } from './index';

/**
 * **전체 메뉴 시트 계약**(2026-12-13 — 하단 탭바의 "전체"가 여는 시트).
 *
 * 잠그는 것: ①내용은 `buildNavTree()` 그대로다(소제목 = 칸, 같은 순서 · 같은 항목) ②모달로 동작한다
 * (이름 붙은 dialog · 열리면 포커스가 안으로 · Esc 로 닫힘 · 닫히면 열었던 버튼으로 복귀 · Tab 이 밖으로
 * 새지 않는다) ③목적지를 누르면 옮겨 가고 닫힌다 ④닫혀 있으면 화면에 아무것도 남기지 않는다.
 */
const n = COMMUNITY_COPY.nav;

function LocationProbe() {
  const { pathname } = useLocation();
  return <output data-testid="pathname">{pathname}</output>;
}

function Harness() {
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <LocationProbe />
      <button type="button" onClick={() => setOpen(true)}>
        전체
      </button>
      <NavDrawer
        id="menu-sheet"
        isOpen={isOpen}
        onClose={() => setOpen(false)}
        account={<button type="button">계정</button>}
      />
    </>
  );
}

const renderSheet = (initialPath = '/') =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="*" element={<Harness />} />
      </Routes>
    </MemoryRouter>
  );

const openSheet = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: '전체' }));
  return screen.getByRole('dialog', { name: n.drawerTitle });
};

describe('NavDrawer — 전체 메뉴 시트', () => {
  it('닫혀 있으면 화면에 아무것도 남기지 않는다 (목적지 링크가 두 벌이 되지 않는다)', () => {
    renderSheet();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('소제목이 내비 트리의 칸과 같고 순서도 같다', async () => {
    const user = userEvent.setup();
    renderSheet();
    const sheet = await openSheet(user);

    const headings = within(sheet)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent);
    expect(headings).toEqual(buildNavTree().map((column) => column.label));
  });

  it('트리의 모든 목적지가 같은 순서의 링크로 있다 — 헤더와 다른 메뉴 체계를 만들지 않는다', async () => {
    const user = userEvent.setup();
    renderSheet();
    const sheet = await openSheet(user);

    const expected = buildNavTree().flatMap((column) => column.items.map((item) => [item.label, item.to]));
    const actual = within(sheet)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]);
    expect(actual).toEqual(expected);
  });

  it('맨 위에 계정 줄(로그인·밝기 전환 자리)을 둔다', async () => {
    const user = userEvent.setup();
    renderSheet();
    const sheet = await openSheet(user);

    expect(within(sheet).getByRole('button', { name: '계정' })).toBeInTheDocument();
  });

  it('열리면 포커스가 시트 안(닫기 버튼)으로 들어간다', async () => {
    const user = userEvent.setup();
    renderSheet();
    const sheet = await openSheet(user);

    expect(within(sheet).getByRole('button', { name: n.drawerClose })).toHaveFocus();
  });

  it('Esc 로 닫히고 포커스가 열었던 버튼으로 돌아간다', async () => {
    const user = userEvent.setup();
    renderSheet();
    await openSheet(user);

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: '전체' })).toHaveFocus();
  });

  it('닫기 버튼으로 닫힌다', async () => {
    const user = userEvent.setup();
    renderSheet();
    const sheet = await openSheet(user);

    await user.click(within(sheet).getByRole('button', { name: n.drawerClose }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('Tab 이 시트 밖으로 새지 않는다 — 처음에서 뒤로 가면 끝으로, 끝에서 앞으로 가면 처음으로', async () => {
    const user = userEvent.setup();
    renderSheet();
    const sheet = await openSheet(user);

    const account = within(sheet).getByRole('button', { name: '계정' });
    const links = within(sheet).getAllByRole('link');
    const last = links[links.length - 1];

    account.focus();
    await user.tab({ shift: true });
    expect(last).toHaveFocus();

    await user.tab();
    expect(account).toHaveFocus();
  });

  it('목적지를 누르면 그 화면으로 옮겨 가고 시트가 닫힌다', async () => {
    const user = userEvent.setup();
    renderSheet('/');
    const sheet = await openSheet(user);

    await user.click(within(sheet).getByRole('link', { name: n.dividendCalendar }));

    expect(screen.getByTestId('pathname')).toHaveTextContent('/dividend/calendar');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('지금 있는 화면의 링크가 현재 위치로 읽힌다', async () => {
    const user = userEvent.setup();
    renderSheet('/dividend/calendar');
    const sheet = await openSheet(user);

    expect(within(sheet).getByRole('link', { name: n.dividendCalendar })).toHaveAttribute('aria-current', 'page');
  });
});
