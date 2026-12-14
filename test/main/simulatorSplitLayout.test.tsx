import { Provider } from 'jotai/react';
import { createStore } from 'jotai/vanilla';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { MainPage } from '@/pages';
import { SIMULATOR_COPY } from '@/shared/constants';
import { PAGE_BOTTOM_BAR_HEIGHT_VAR } from '@/pages/Main/hooks';
import { settingsDrawerPanel } from '@/test';

/**
 * 시뮬레이터 2단 배치(2026-12-14 개편 — docs/redesign/BRIEF.md §4).
 *
 * - PC(981px 이상): 투자 조건 패널이 결과 **왼쪽에 상시** 선다. 버튼을 누르지 않아도 조건을 바꿀 수 있고,
 *   바꾸면 오른쪽 결과가 곧바로 다시 계산된다(이 화면의 핵심 경험).
 * - 1단(980px 이하): 결과가 본문이고, 아래 고정 요약 바의 "조건 바꾸기"가 설정 드로어를 연다.
 *
 * 폭은 `matchMedia` 로 흉내 낸다 — jsdom 은 레이아웃을 계산하지 않으므로 JS 판정(useSplitLayout)만 갈린다.
 */

type User = ReturnType<typeof userEvent.setup>;

const LAZY_MODAL_TIMEOUT = { timeout: 3000 };
const originalMatchMedia = window.matchMedia;

/** `(min-width: Npx)` 질의를 주어진 뷰포트 폭으로 판정하는 matchMedia. */
const emulateViewportWidth = (width: number) => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => {
      const min = /min-width:\s*(\d+)px/.exec(query);
      const max = /max-width:\s*(\d+)px/.exec(query);
      const matches = (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]));
      return {
        matches,
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false
      };
    }
  });
};

beforeAll(async () => {
  await import('@/pages/Main/components/TickerModal');
});

afterEach(() => {
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: originalMatchMedia });
});

const renderApp = (): User => {
  render(
    <Provider store={createStore()}>
      <MainPage />
    </Provider>
  );
  return userEvent.setup();
};

const createFromPreset = async (user: User, ticker: string): Promise<void> => {
  await user.click(screen.getByRole('button', { name: '티커 생성 열기' }));
  const dialog = await screen.findByRole('complementary', { name: '티커 생성' }, LAZY_MODAL_TIMEOUT);
  await user.type(within(dialog).getByRole('textbox', { name: '프리셋 티커 검색' }), ticker);
  await user.click(within(dialog).getByRole('option', { name: `${ticker} 선택` }));
  await user.click(within(dialog).getByRole('button', { name: '생성' }));
};

/** 핵심 지표 "월배당(월평균)" 타일의 값 글자. 라벨과 값은 같은 타일(가장 가까운 div) 안에 있다. */
const monthlyDividendText = (): string =>
  (screen.getByText('월배당(월평균: 연/12)').closest('div') as HTMLElement).textContent ?? '';

describe('PC 2단 — 조건 패널이 결과 옆에 상시 보인다', () => {
  it('버튼을 누르지 않아도 조건 패널이 보이고, 조건을 바꾸면 결과가 바뀐다', async () => {
    emulateViewportWidth(1280);
    const user = renderApp();

    const aside = screen.getByRole('complementary', { name: SIMULATOR_COPY.settingsAsideTitle });
    const monthly = within(aside).getByLabelText('월 투자금 (원)');
    expect(monthly).toBeVisible();
    // PC 에는 서랍을 여는 "투자 설정" 버튼이 없다 — 조건이 이미 옆에 있다.
    expect(screen.queryByRole('button', { name: SIMULATOR_COPY.settingsTitle })).not.toBeInTheDocument();

    await createFromPreset(user, 'SCHD');
    await screen.findByText('월배당(월평균: 연/12)');
    const before = monthlyDividendText();

    await user.clear(monthly);
    await user.type(monthly, '3000000');
    await user.tab();

    await waitFor(() => expect(monthlyDividendText()).not.toBe(before));
    // PC 에서는 하단 요약 바를 그리지 않는다(결과가 옆 단에 늘 보인다).
    expect(screen.queryByRole('region', { name: SIMULATOR_COPY.summaryBar.ariaLabel })).not.toBeInTheDocument();
  });

  it('"조건 수정"을 누르면 서랍이 아니라 왼쪽 패널로 포커스가 간다', async () => {
    emulateViewportWidth(1280);
    const user = renderApp();
    await createFromPreset(user, 'SCHD');

    await user.click(await screen.findByRole('button', { name: SIMULATOR_COPY.editCondition }));

    const aside = screen.getByRole('complementary', { name: SIMULATOR_COPY.settingsAsideTitle });
    await waitFor(() => expect(aside).toHaveFocus());
    expect(screen.queryByRole('button', { name: SIMULATOR_COPY.settingsClose })).not.toBeInTheDocument();
  });
});

describe('1단(980px 이하) — 아래 요약 바가 조건을 연다', () => {
  it('요약 바에 대표 숫자가 서고, "조건 바꾸기"가 설정 드로어를 연다', async () => {
    emulateViewportWidth(390);
    const user = renderApp();

    expect(screen.queryByRole('complementary', { name: SIMULATOR_COPY.settingsAsideTitle })).not.toBeInTheDocument();
    // 종목을 담으려면 먼저 드로어를 연다(빈 상태에는 요약 바가 없다).
    await user.click(screen.getByRole('button', { name: SIMULATOR_COPY.settingsTitle }));
    await createFromPreset(user, 'SCHD');
    await user.click(screen.getByRole('button', { name: SIMULATOR_COPY.settingsClose }));

    const bar = await screen.findByRole('region', { name: SIMULATOR_COPY.summaryBar.ariaLabel });
    expect(within(bar).getByText(SIMULATOR_COPY.summaryBar.label(20))).toBeInTheDocument();
    // 바가 서 있는 동안 그 높이를 문서에 알린다 — 공용 "맨 위로" 버튼이 이 값만큼 올라가 "조건 바꾸기"를 가리지 않는다.
    expect(document.documentElement.style.getPropertyValue(PAGE_BOTTOM_BAR_HEIGHT_VAR)).not.toBe('');

    await user.click(within(bar).getByRole('button', { name: SIMULATOR_COPY.summaryBar.action }));
    expect(within(settingsDrawerPanel()).getByLabelText('월 투자금 (원)')).toBeVisible();
  });
});
