import { useEffect, useId, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useLocation } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { X } from 'lucide-react';
import { buildNavTree } from '@/components/PrimaryNav';
import { COMMUNITY_COPY } from '@/shared/constants/community';
import { SIMULATOR_PATH } from '@/shared/constants/routes';
import { useDrawerBackClose, useOverlayEscape, useOverlayPresence } from '@/shared/hooks';
import { ICON } from '@/shared/styles';
import type { NavDrawerProps } from './NavDrawer.types';
import {
  DrawerLink,
  DrawerLinkLabel,
  DrawerNav,
  Group,
  GroupLabel,
  GroupLinks,
  SheetAccount,
  SheetBody,
  SheetClose,
  SheetGrabber,
  SheetHead,
  SheetPanel,
  SheetScrim,
  SheetTitle
} from './NavDrawer.styled';

const n = COMMUNITY_COPY.nav;

/** 닫힘 애니메이션 동안 DOM 에 붙잡아 두는 시간. `NavDrawer.styled.ts` 의 EXIT_MS 와 짝이다. */
const SHEET_EXIT_MS = 150;

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * **전체 메뉴 시트** — 하단 탭바의 "전체"가 여는, 아래에서 올라오는 시트(2026-12-13 전면 개편).
 *
 * 폴더·컴포넌트 이름이 `NavDrawer` 인 것은 종전 왼쪽 서랍(2026-08-07)의 이름을 그대로 둔 것이다 —
 * 하는 일("좁은 폭에서 내비 전부를 펼쳐 보여준다")이 같고, 이름을 바꾸면 얻는 것 없이 import 만 흔들린다.
 *
 * ## 묶음을 펼쳐 둔다
 * 헤더에서 "외부 포트폴리오"·"캘린더"는 눌러서 여는 메뉴지만, 여기서는 **소제목 + 목록**이다.
 * 좁은 화면에서 한 번 더 눌러 펼치게 하면 목적지까지 두 번 눌러야 한다.
 *
 * ## 목록의 출처는 하나다
 * 🔴 목적지는 `components/PrimaryNav` 의 `buildNavTree()` 에서 **가져다 쓴다**. 여기서 다시 적으면
 * 메뉴가 두 벌이 되어 한쪽만 갱신되는 날 조용히 갈린다 — 항목을 추가할 곳은 언제나 저쪽이다.
 * 헤더의 일곱 칸이 여기서는 일곱 소제목이고, 순서도 트리 순서 그대로다.
 * ⚠ 표시 조건(`isCommunityEnabled`·`isGoogleSheetsEnabled`)도 그 함수 안에 있다.
 *
 * ## 모달 계약
 * - `role="dialog"` + `aria-modal` + 제목으로 이름. 열리면 닫기 버튼으로 포커스, 닫히면 열었던 요소로 복귀.
 * - **포커스를 가둔다**(Tab 이 시트 밖으로 새지 않는다). 다만 포커스가 이미 시트 밖(시트 위에 뜬
 *   로그인 모달)에 있으면 건드리지 않는다 — 위에 뜬 층이 자기 포커스를 관리한다.
 * - Esc · 딤 누르기 · 닫기 버튼 · 뒤로가기로 닫힌다. 위에 다른 모달이 열려 있으면 Esc 는 그쪽이 먼저 받는다.
 * - 열려 있는 동안 뒤 문서는 스크롤되지 않는다.
 * - 닫혀 있을 때는 **DOM 에 없다.** 계정 줄(로그인·밝기 토글)이 헤더의 것과 동시에 두 벌 서지 않는다.
 *
 * ⚠ Router 컨텍스트 안에서만 렌더할 것(NavLink·useLocation) — 호출부(`AppHeader`)가 가드한다.
 */
export default function NavDrawer({ id, isOpen, onClose, account }: NavDrawerProps) {
  const groups = buildNavTree();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const location = useLocation();
  const presence = useOverlayPresence(isOpen ? true : null, SHEET_EXIT_MS);

  // 뒤로가기 = 시트 닫기(페이지 이탈 아님).
  useDrawerBackClose(isOpen, onClose);
  // Escape = 닫기. 위에 모달·공유 창이 열려 있으면 그쪽이 먼저 닫히고 이 시트는 남는다.
  useOverlayEscape(isOpen, onClose);

  /* 화면이 바뀌면 닫는다 — 링크는 스스로 닫지만, 계정 메뉴(프로필 설정 등)는 navigate 만 한다.
     열린 채로 두면 이동한 화면이 시트에 가려 "아무 일도 안 일어난" 것처럼 보인다. */
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const routeKey = `${location.pathname}${location.search}`;
  const openedAtRouteRef = useRef(routeKey);
  useEffect(() => {
    if (!isOpen) {
      openedAtRouteRef.current = routeKey;
      return;
    }
    if (openedAtRouteRef.current !== routeKey) onCloseRef.current();
  }, [isOpen, routeKey]);

  useEffect(() => {
    if (!isOpen) return undefined;

    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();

    return () => {
      // 닫힌 뒤 포커스가 body 로 떨어지면 키보드 사용자는 위치를 잃는다 — 열었던 요소로 돌린다.
      const restore = restoreRef.current;
      if (restore && restore.isConnected) restore.focus();
    };
  }, [isOpen]);

  /* 뒤 문서 스크롤 잠금. 시트는 전 폭 모달이라 딤과 잠금이 한 축이다 — 딤 위에서 배경이 굴러가면
     딤이 거짓말이 된다. 이전 값을 기억했다가 그대로 돌려놓는다(다른 드로어가 먼저 잠갔을 수 있다). */
  useEffect(() => {
    if (!isOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusables = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!presence.value) return null;

  const renderLink = (to: string, label: string, Icon: LucideIcon) => (
    /* 🔴 누르면 닫는다 — 같은 화면의 링크를 누른 경우(주소가 안 바뀐다)에도 시트가 남지 않게 한다. */
    <DrawerLink key={to} to={to} end={to === SIMULATOR_PATH} onClick={onClose}>
      <Icon size={ICON.lg} strokeWidth={1.8} aria-hidden focusable={false} />
      <DrawerLinkLabel>{label}</DrawerLinkLabel>
    </DrawerLink>
  );

  return (
    <>
      <SheetScrim $phase={presence.phase} aria-hidden onClick={onClose} />
      <SheetPanel
        id={id}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        $phase={presence.phase}
        onKeyDown={handleKeyDown}
      >
        <SheetGrabber aria-hidden />
        <SheetHead>
          <SheetTitle id={titleId}>{n.drawerTitle}</SheetTitle>
          {account ? <SheetAccount>{account}</SheetAccount> : null}
          <SheetClose type="button" ref={closeRef} aria-label={n.drawerClose} onClick={onClose}>
            <X size={20} strokeWidth={1.8} aria-hidden focusable={false} />
          </SheetClose>
        </SheetHead>

        <SheetBody>
          <DrawerNav aria-label={n.primaryLabel}>
            {/*
              🔴 **헤더 메뉴와 같은 목록·같은 순서여야 한다**(2026-08-14 여정 재편). 두 진입점이 같은
                 목적지를 다른 이름·다른 자리에 두면 사용자는 두 개의 메뉴 체계를 배워야 한다.
                 그래서 항목을 여기서 손으로 적지 않고 트리를 **그대로 편다.**
            */}
            {groups.map(({ label, Icon: GroupIcon, items }) => (
              <Group key={label}>
                <GroupLabel>
                  <GroupIcon size={ICON.md} strokeWidth={1.8} aria-hidden focusable={false} />
                  {label}
                </GroupLabel>
                <GroupLinks>{items.map((item) => renderLink(item.to, item.label, item.Icon))}</GroupLinks>
              </Group>
            ))}
          </DrawerNav>
        </SheetBody>
      </SheetPanel>
    </>
  );
}
