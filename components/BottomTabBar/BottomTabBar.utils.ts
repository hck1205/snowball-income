import { BookOpen, Calculator, CalendarDays, Home } from 'lucide-react';
import { CALENDAR_GROUP_ITEMS, isNavPathActive } from '@/components/PrimaryNav';
import { SIMULATOR_PATH } from '@/shared/constants/routes';
import type { BottomTab } from './BottomTabBar.types';

/**
 * 하단 탭바의 글자. 탭 라벨은 **짧은 명사 한 낱말**이다 — 폭 320px 에서 다섯 칸이 64px 씩이라
 * 세 글자를 넘기면 줄이 바뀐다.
 */
export const BOTTOM_TAB_COPY = {
  /** nav 랜드마크 이름. 헤더의 '주요 메뉴'와 달라야 스크린리더의 랜드마크 목록에서 둘이 구분된다. */
  navLabel: '바로가기 메뉴',
  home: '홈',
  simulator: '계산기',
  ticker: '종목',
  calendar: '캘린더',
  /** 전체 메뉴 시트를 여는 칸. 목적지가 아니라 버튼이다. */
  all: '전체'
} as const;

/**
 * 하단 탭 네 칸(다섯째 "전체"는 목적지가 아니라 시트를 여는 버튼이라 여기 없다).
 *
 * 🔴 **이것은 내비의 정본이 아니다.** 정본은 `components/PrimaryNav` 의 `buildNavTree()` 하나이고,
 * 이 넷은 그 트리에 **이미 있는 목적지 중 자주 가는 것의 지름길**이다(홈만 예외 — 트리에는 홈이
 * 없고 워드마크가 그 일을 한다). 여기 있는 주소는 전부 "전체" 시트에서도 닿는다.
 * 새 화면을 붙일 곳은 언제나 저 트리다 — 탭을 늘리지 마라(다섯 칸이 엄지 폭의 상한이다).
 *
 * 고른 근거(`docs/redesign/BRIEF.md` §3): 타깃 사용자의 주 동선이 "계산해 본다 → 종목을 찾는다 →
 * 지급 일정을 본다"다.
 */
export const BOTTOM_TABS: readonly BottomTab[] = [
  { id: 'home', to: '/', label: BOTTOM_TAB_COPY.home, Icon: Home },
  { id: 'simulator', to: SIMULATOR_PATH, label: BOTTOM_TAB_COPY.simulator, Icon: Calculator },
  { id: 'ticker', to: '/ticker/all', label: BOTTOM_TAB_COPY.ticker, Icon: BookOpen },
  { id: 'calendar', to: '/dividend/calendar', label: BOTTOM_TAB_COPY.calendar, Icon: CalendarDays }
];

/** `/ticker/*` 인데 종목 탭의 것이 아닌 화면 — 트리에서 '내 자산계획' 묶음에 속한다. */
const TICKER_TAB_EXCLUDED = ['/ticker/overlap'];

/**
 * 탭이 "지금 이 구역 안에 있다"를 말할지 정한다.
 *
 * 탭은 **구역**을 말한다(헤더의 접힌 묶음 트리거와 같은 뜻). 종목 상세(`/ticker/schd`)에서 종목 탭이,
 * 캘린더 묶음의 어느 화면에서든 캘린더 탭이 켜진다 — 탭의 주소와 정확히 같은 화면에서만 켜면
 * 한 단계만 들어가도 "나는 지금 어디에도 없다"가 된다.
 * ⚠ 홈은 정확히 `/` 일 때만이다. 접두어로 보면 모든 화면이 홈이 된다.
 */
export function isBottomTabActive(tab: BottomTab, pathname: string): boolean {
  switch (tab.id) {
    case 'home':
      return pathname === '/';
    case 'ticker':
      return (
        pathname.startsWith('/ticker/') && !TICKER_TAB_EXCLUDED.some((excluded) => isNavPathActive(pathname, excluded))
      );
    case 'calendar':
      return CALENDAR_GROUP_ITEMS.some((item) => isNavPathActive(pathname, item.to));
    default:
      return isNavPathActive(pathname, tab.to);
  }
}
