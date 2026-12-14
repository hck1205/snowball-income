// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HOME_COPY } from '@/pages/Home/copy';
import { buildGoalCards } from '@/pages/Home/components';
import { LANDING_GOALS, findLandingGoal } from '@/shared/constants/landingGoals';
import { trackEvent } from '@/shared/lib/analytics';
import { renderHomePage, setWorkspaceMarker } from './homeHarness';

/*
 * 🔴 모듈을 목한다 — 실제 `trackEvent` 는 jsdom·localhost 에서 아무것도 하지 않아(`isAnalyticsEnabled`)
 * gtag 를 지켜보면 늘 초록이면서 아무것도 검증하지 못한다.
 */
vi.mock('@/shared/lib/analytics', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/shared/lib/analytics')>();
  return { ...actual, trackEvent: vi.fn() };
});

/**
 * 첫 화면 히어로 **바로 계산**(2026-12-14 개편).
 *
 * 잠그는 것: ①고르면 그 자리에서 답이 바뀐다 ②답은 목표 카드와 **같은 계산**이다(새 계산식 없음)
 * ③주 버튼은 기존 진입 경로(`/simulator?goal=`)로 간다 ④계측이 남는다.
 * 🔴 사용자 행동(누르기)과 보이는 글자로만 단정한다.
 */

const copy = HOME_COPY.quickCalc;
const tracked = vi.mocked(trackEvent);

const result = () => document.querySelector('[data-quick-calc-result]') as HTMLElement;
const goalOption = (label: string) =>
  within(screen.getByRole('group', { name: copy.goalLabel })).getByRole('button', { name: label });

beforeEach(() => {
  setWorkspaceMarker(false);
  tracked.mockClear();
});

afterEach(() => {
  setWorkspaceMarker(false);
});

describe('히어로 바로 계산', () => {
  it('처음부터 답이 보인다 — 아무것도 누르지 않아도 기간·자산·월 배당이 있다', () => {
    renderHomePage();

    const text = result().textContent ?? '';
    expect(text).toMatch(/\d+년|\d+개월/);
    expect(text).toContain(copy.assetLabel);
    expect(text).toContain(copy.dividendLabel);
    expect(text).toMatch(/억 원/);
    expect(text).toMatch(/월 \d+만원/);
  });

  it('🔴 목표 카드와 같은 숫자를 말한다 — 같은 목표·같은 월 적립금이면 기간이 같다', () => {
    renderHomePage();

    // 처음 값은 1억 만들기 · 월 100만원 — 목표 카드가 기준으로 삼는 조합이다.
    const card = buildGoalCards(LANDING_GOALS).find((model) => model.goal.id === 'asset-100m');
    expect(card?.preview?.value).toBeTruthy();
    expect(result().textContent).toContain(card!.preview!.value);
  });

  it('목표를 바꾸면 그 자리에서 답이 바뀐다', async () => {
    const user = userEvent.setup();
    renderHomePage();

    const before = result().textContent;
    await user.click(goalOption('5억 만들기'));

    expect(goalOption('5억 만들기')).toHaveAttribute('aria-pressed', 'true');
    expect(goalOption('1억 만들기')).toHaveAttribute('aria-pressed', 'false');
    expect(result().textContent).not.toBe(before);
    expect(result().textContent).toContain('5억 만들기');
    expect(result().textContent).toContain('약 5억 원');
  });

  it('🔴 배당 목표는 필요한 원금이 모이는 자산이 되고, 그때 월 배당이 목표 금액과 같다', async () => {
    const user = userEvent.setup();
    renderHomePage();

    await user.click(goalOption('월 100만원'));

    const text = result().textContent ?? '';
    // 목표 카드의 "필요한 원금 약 3.5억 원"과 같은 값이다.
    const dividendCard = buildGoalCards(LANDING_GOALS).find((model) => model.goal.id === 'dividend-100');
    expect(text).toContain(dividendCard!.preview!.value);
    // 그때 받는 월 배당 칸 — 필요 원금의 정확한 역함수라 목표 금액으로 돌아온다.
    expect(within(result()).getByText(copy.dividendLabel).nextElementSibling?.textContent).toBe('월 100만원');
  });

  it('매달 넣을 돈을 늘리면 기간이 짧아진다 — 스텝퍼와 빠른 금액 둘 다', async () => {
    const user = userEvent.setup();
    renderHomePage();

    const monthly = () => document.querySelector('[data-quick-calc-monthly]')?.textContent;
    expect(monthly()).toBe('100만원');

    const years = () => Number((result().textContent ?? '').match(/(\d+)년/)?.[1] ?? 0);
    const start = years();

    await user.click(screen.getByRole('button', { name: copy.increase }));
    expect(monthly()).toBe('110만원');

    await user.click(within(screen.getByRole('group', { name: copy.monthlyPresetsLabel })).getByRole('button', { name: '200만원' }));
    expect(monthly()).toBe('200만원');
    expect(years()).toBeLessThan(start);

    await user.click(screen.getByRole('button', { name: copy.decrease }));
    expect(monthly()).toBe('190만원');
  });

  it('🔴 주 버튼은 고른 목표를 실어 기존 진입 경로로 간다 — 새 쿼리 파라미터를 만들지 않는다', async () => {
    const user = userEvent.setup();
    renderHomePage();

    const cta = () => screen.getByRole('link', { name: new RegExp(copy.cta) });
    expect(cta()).toHaveAttribute('href', '/simulator?goal=asset-100m');

    await user.click(goalOption('월 50만원'));
    expect(cta()).toHaveAttribute('href', '/simulator?goal=dividend-50');
  });

  it('주 버튼을 누르면 계측한다 — 목표 카드의 goal_selected 와 섞지 않는다', async () => {
    const user = userEvent.setup();
    renderHomePage();

    await user.click(goalOption('3억 만들기'));
    await user.click(screen.getByRole('link', { name: new RegExp(copy.cta) }));

    const goal = findLandingGoal('asset-300m')!;
    expect(tracked).toHaveBeenCalledWith('cta_click', {
      cta_name: 'home_quick_calc',
      goal_id: goal.id,
      goal_kind: goal.kind,
      monthly_contribution: 1_000_000
    });
    expect(tracked.mock.calls.some((call) => call[0] === 'goal_selected')).toBe(false);
  });
});

describe('도구 바로가기', () => {
  it('도구 타일이 링크로 있고 시뮬레이터·캘린더·종목 비교가 들어 있다', () => {
    renderHomePage();

    const section = screen.getByRole('region', { name: HOME_COPY.tools.title });
    const links = within(section).getAllByRole('link');
    expect(links.length).toBeGreaterThanOrEqual(8);
    const hrefs = links.map((link) => link.getAttribute('href'));
    for (const href of ['/simulator', '/dividend/calendar', '/ticker/compare']) {
      expect(hrefs).toContain(href);
    }
  });

  it('타일을 누르면 목적지와 함께 계측한다', async () => {
    const user = userEvent.setup();
    renderHomePage();

    const section = screen.getByRole('region', { name: HOME_COPY.tools.title });
    const calendar = within(section).getAllByRole('link').find((link) => link.getAttribute('href') === '/dividend/calendar');
    await user.click(calendar!);

    expect(tracked).toHaveBeenCalledWith('cta_click', { cta_name: 'home_tool', link_path: '/dividend/calendar' });
  });
});
