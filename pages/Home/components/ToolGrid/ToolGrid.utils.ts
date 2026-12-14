import type { IconTileTone } from '@/components/common';
import { buildNavTree } from '@/components/PrimaryNav';
import {
  DIVIDEND_EX_DATES_PATH,
  DIVIDEND_MONTHLY_PAY_PATH,
  DIVIDEND_TARGET_PATH,
  DIVIDEND_TAX_PATH,
  RETIREMENT_INCOME_PATH,
  SIMULATOR_PATH
} from '@/shared/constants/routes';
import { MARKET_PULSE_PATH } from '@/pages/MarketPulse/marketPulseRoute';
import { HOME_COPY } from '../../copy';
import type { ToolTileModel } from './ToolGrid.types';

const d = HOME_COPY.tools.descriptions;

/**
 * 첫 화면 도구 바로가기 — **목적지와 순서만** 여기서 정한다.
 *
 * ## 🔴 이름·아이콘은 내비가 소유한다
 * 라벨과 아이콘은 `buildNavTree()`(내비 정본)에서 `to` 로 찾아 온다. 여기서 이름을 다시 적으면 내비와
 * 첫 화면이 같은 화면을 다른 이름으로 부르기 시작한다. 같은 이유로 **트리에 없는 목적지는 그리지 않는다** —
 * 배포 플래그로 꺼진 라우트(가계부 등)는 트리에서 빠지므로, 여기서도 자동으로 빠져 죽은 링크가 생기지 않는다.
 *
 * ## 색은 갈래를 말한다(라벨이 늘 함께 있다)
 * brand = 내 돈 계산 · accent = 언제(일정) · accentAlt = 종목 · identity = 내 것·시장.
 * 🔴 색 단독 채널 금지 — 타일은 장식이고 이름이 글자로 옆에 있다.
 *
 * ⚠ 순서는 이 앱의 본령(계산) → 자주 찾는 일정 → 종목 → 나머지다. 열이 2·3·4 로 바뀌어도
 *   빈칸이 남지 않게 **12개**(2·3·4 의 공배수)를 둔다.
 */
const HOME_TOOL_SPECS: ReadonlyArray<{ to: string; tone: IconTileTone; description: string }> = [
  { to: SIMULATOR_PATH, tone: 'brand', description: d.simulator },
  { to: DIVIDEND_TARGET_PATH, tone: 'brand', description: d.dividendTarget },
  { to: DIVIDEND_TAX_PATH, tone: 'brand', description: d.dividendTax },
  { to: RETIREMENT_INCOME_PATH, tone: 'brand', description: d.retirementIncome },
  { to: '/dividend/calendar', tone: 'accent', description: d.dividendCalendar },
  { to: DIVIDEND_EX_DATES_PATH, tone: 'accent', description: d.dividendExDates },
  { to: DIVIDEND_MONTHLY_PAY_PATH, tone: 'accent', description: d.dividendMonthlyPay },
  { to: '/ticker/compare', tone: 'accentAlt', description: d.tickerCompare },
  { to: '/ticker/all', tone: 'accentAlt', description: d.tickers },
  { to: '/ticker/overlap', tone: 'accentAlt', description: d.etfMix },
  { to: '/dividend/portfolio', tone: 'identity', description: d.myPortfolio },
  { to: MARKET_PULSE_PATH, tone: 'identity', description: d.marketPulse }
];

/** 내비 트리에서 이름·아이콘을 찾아 붙인다 — 순수 함수(호출 시점의 배포 플래그를 읽는다). */
export const buildHomeTools = (): ToolTileModel[] => {
  const leaves = buildNavTree().flatMap((column) => column.items);

  return HOME_TOOL_SPECS.flatMap((spec) => {
    const leaf = leaves.find((item) => item.to === spec.to);
    return leaf ? [{ to: leaf.to, label: leaf.label, Icon: leaf.Icon, tone: spec.tone, description: spec.description }] : [];
  });
};
