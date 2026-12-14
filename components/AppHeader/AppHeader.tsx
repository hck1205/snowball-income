import { memo, useCallback, useEffect, useId, useRef, useState } from 'react';
import { useInRouterContext } from 'react-router-dom';
import { PrimaryNav, PrimaryNavLinks } from '@/components/PrimaryNav';
import { NavDrawer } from '@/components/NavDrawer';
import BottomTabBar from '@/components/BottomTabBar';
import HeaderOverflowMenu from '@/components/HeaderOverflowMenu';
import ColorSchemeToggle from '@/components/ColorSchemeToggle';
import { AuthControl } from '@/components/community/AuthControl';
import { isCommunityEnabled } from '@/shared/lib/supabase';
import { publishHeaderHeight } from './AppHeader.utils';
import {
  Actions,
  AuthSlot,
  BrandHippo,
  HeaderInner,
  HeaderRoot,
  LeadingSlot,
  LogoSlot,
  LogoSlotStatic,
  NavSlot,
  ThemeSlot,
  UtilityGroup
} from './AppHeader.styled';
import type { AppHeaderProps } from './AppHeader.types';

/** 앱 표준 좌우 여백 — `FeatureLayout`(시뮬레이터 본문)·티커 셸 본문과 같은 값. */
const DEFAULT_CONTENT_GUTTER = 'clamp(12px, 2vw, 20px)';

/**
 * **앱의 유일한 틀.** 시뮬레이터 · 내 포트폴리오 · 배당 캘린더 · ETF 소개 · 커뮤니티가 전부 이것을 쓴다.
 *
 * 페이지가 다르다고 헤더를 다시 조립하지 않는다 — 그렇게 하던 시절(3벌 복제)에는 화면을 옮길 때마다
 * 로그인 버튼이 있다 없다 하고 여백·높이가 미묘하게 달랐다. 페이지별 차이는 **슬롯 prop 으로만**
 * 들어온다(`AppHeader.types.ts` 참고). 복제 재발은 `test/shared/appHeaderSingleSource.test.ts` 가 막는다.
 *
 * ## 형태 (2026-12-13 전면 개편 — `docs/redesign/BRIEF.md` §3, 지면 규약은 `docs/redesign/SHELL.md`)
 *
 *   ≥1024  **한 줄 64px** — 로고(하마 32px + 워드마크) · 내비 7칸 · 로그인 · 밝기 · 더보기
 *   ≤1023  **상단 바 56px** — 로고 · 로그인 · 더보기
 *          + **하단 탭바**(홈 · 계산기 · 종목 · 캘린더 · 전체) + "전체"가 여는 **전체 메뉴 시트**
 *
 * 종전에는 전 폭 두 줄(105px)에 좁은 폭 햄버거 → 왼쪽 서랍이었다. 서랍은 자주 가는 화면까지 두 번
 * 눌러야 했고, 햄버거는 엄지가 닿지 않는 왼쪽 위에 있었다. 탭바는 한 번에, 엄지 자리에서 닿는다.
 * DOM 은 하나이고 배치만 CSS 가 바꾼다 — 폭마다 다른 마크업을 만들지 마라.
 *
 * 🔴 **탭바와 시트는 이 컴포넌트가 그린다**(라우터 레이아웃이 아니다). 시트 맨 위의 로그인이
 * `CommunityAuthProvider` 를 요구하는데 그 Provider 는 페이지 셸이 소유하고, 이 헤더가 서는 자리가
 * 정확히 그 안쪽이기 때문이다. 헤더가 없는 화면에는 탭바도 없다 — 그래서 탭바 높이 변수는
 * 폴백(0px)과 함께 읽는다(`shared/styles/headerSurface.ts` 의 `bottomNavHeight`).
 *
 * 항상 그리는 것:
 *   - 워드마크(홈 링크) + 라우트 메뉴 — `PrimaryNav` / `PrimaryNavLinks`
 *   - **화면 밝기 토글(라이트 ↔ 다크)** — 2026-08-01 사용자 결정으로 색 프리셋 8종 팝오버를 이 토글
 *     하나로 줄였다(프리셋은 화면에서만 감췄다 — `shared/constants/palette`).
 *     ≤1023 에서는 상단 바가 아니라 전체 메뉴 시트 맨 위에 선다.
 *   - 로그인·프로필 — `AuthControl`. **커뮤니티가 꺼진 배포(`isCommunityEnabled=false`)에선 렌더하지 않는다**
 *     (세션·모달 배선이 없으므로).
 *   - 더보기(⋯) — 앱 설치(+시뮬레이터에선 튜토리얼·PDF).
 *
 * ⚠ 구 슬롯 `center`(커뮤니티 갤러리 검색)·`below`(모바일 검색 펼침 바)는 **삭제됐다**(2026-07-31).
 * 페이지 위젯은 그 페이지 본문 첫 줄에 둔다.
 *
 * ⚠ 번들: `AuthControl`·`HeaderOverflowMenu` 는 시뮬레이터(`MainPage`, eager)가 이미 쓰고 있어
 * 엔트리 그래프에 있다. supabase-js SDK 는 `getSupabaseClient()` 의 **동적 import** 뒤에 있으므로
 * 이 헤더를 티커·캘린더 lazy 청크에서 써도 엔트리에 SDK 가 새로 실리지 않는다.
 *
 * ⚠ `AuthControl` 은 `useCommunityAuth()`(Provider 없으면 throw)에 의존한다 — 커뮤니티가 켜진 배포에서
 * 이 헤더를 쓰는 화면은 **`CommunityAuthProvider` 안**에 있어야 한다(MainPage · CommunityLayout ·
 * TickerPageShell 이 각자 소유).
 */
function AppHeaderComponent({
  brandAs = 'span',
  status,
  actions,
  overflowMenu,
  contentGutter = DEFAULT_CONTENT_GUTTER
}: AppHeaderProps) {
  const rootRef = useRef<HTMLElement>(null);
  const inRouter = useInRouterContext();
  const menuSheetId = useId();
  const [isMenuSheetOpen, setMenuSheetOpen] = useState(false);
  const openMenuSheet = useCallback(() => setMenuSheetOpen(true), []);
  const closeMenuSheet = useCallback(() => setMenuSheetOpen(false), []);

  /* 로고 그림 한 벌 — 링크판·정적판이 **같은 그림**을 쓰도록 여기서 한 번만 만든다. */
  const logo = (
    <BrandHippo
      src="/images/hippo/hippo_hugging_coin.png"
      alt=""
      width={32}
      height={32}
      loading="eager"
      decoding="async"
      draggable={false}
    />
  );

  /* 헤더 높이를 CSS 변수로 발행한다(아래에 붙는 sticky 요소들이 쓴다). 폭이 경계를 넘으면
     64 ↔ 56px 로 바뀌므로 마운트 1회가 아니라 ResizeObserver 로 계속 따라간다. */
  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    publishHeaderHeight(element);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => publishHeaderHeight(element));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    /*
      🔴 탭바와 시트는 **헤더 밖**(형제)이다. HeaderRoot 는 sticky + z-index + backdrop-filter 라
      자기 쌓임 맥락을 만들고 fixed 자손의 컨테이닝 블록이 된다 — 그 안에 두면 탭바가 화면 아래가
      아니라 헤더 아래에 붙고, 시트는 헤더 층(zIndex.headerSurface) 밖으로 못 나간다
      (2026-08-07 사용자 신고: 메뉴가 콘텐츠 뒤에서 나온다).
    */
    <>
      <HeaderRoot ref={rootRef}>
        {/* 슬롯을 **DOM 순서대로** 놓는다: 로고 → 브랜드 → 메뉴 → 컨트롤. 눈으로 보는 순서와
            탭 순서가 같다. ≤1023 에서는 메뉴 슬롯이 숨고(display:none) 나머지 순서는 그대로다. */}
        <HeaderInner $gutter={contentGutter}>
          {/*
            🔴 앱에서 로고가 서는 **유일한 자리**다(2026-08-03 사용자 지시: "Hungry Hippo 왼쪽에만").
            하마+금화를 쓰는 이유: 금화가 없으면 그냥 동물 그림이고, 있으면 "배당을 먹고 자란다"가
            한 장으로 읽힌다.
            ⚠ 장식이다 — 이름은 옆 워드마크가 진다. label 을 주면 접근명이 두 번 읽힌다.
            ⚠ 링크지만 접근성 트리에서는 감춘다 — 옆 워드마크가 이미 홈 링크다(LogoSlot 주석).
            ⚠ 라우터가 없는 렌더에서는 링크가 죽으므로 정적 슬롯으로 떨어진다(PrimaryNav 와 같은 방어).
          */}
          {inRouter ? (
            <LogoSlot to="/" aria-hidden tabIndex={-1}>
              {logo}
            </LogoSlot>
          ) : (
            <LogoSlotStatic aria-hidden>{logo}</LogoSlotStatic>
          )}

          <LeadingSlot>
            <PrimaryNav brandAs={brandAs} withLinks={false} />
            {status}
          </LeadingSlot>

          {/* 라우트 메뉴 7칸 — ≥1024 에서만 보인다. 넘치면 자기 안에서 가로 스크롤된다(최후 방어선). */}
          <NavSlot>
            <PrimaryNavLinks />
          </NavSlot>

          <Actions>
            {actions}
            {isCommunityEnabled ? (
              <AuthSlot>
                <AuthControl />
              </AuthSlot>
            ) : null}
            {/* 밝기 · 더보기는 둘 다 "환경 설정"이라 오른쪽 끝에 같은 규격(secondary·sm·iconOnly)으로 붙는다.
                ⚠ 묶음은 배치만 바꾼다 — 두 진입점 모두 그대로 있다(AppHeader.test.tsx 가 세고 있다). */}
            <UtilityGroup>
              <ThemeSlot>
                <ColorSchemeToggle />
              </ThemeSlot>
              {/* 기본 더보기엔 튜토리얼이 없다 — 코치마크 투어는 시뮬레이터 화면 전용이라
                  다른 화면에서는 띄울 대상이 없다. 시뮬레이터는 자기 메뉴를 넘긴다. */}
              {overflowMenu ?? <HeaderOverflowMenu showTutorial={false} />}
            </UtilityGroup>
          </Actions>
        </HeaderInner>
      </HeaderRoot>

      {/* ⚠ 라우터가 없는 렌더에서는 통째로 빠진다 — 탭바·시트 안이 전부 링크라 라우터 밖에서 죽는다
          (PrimaryNav 가 쓰는 것과 같은 방어). 그 렌더에는 갈 곳도 없으므로 잃는 것이 없다. */}
      {inRouter ? (
        <>
          <BottomTabBar menuId={menuSheetId} isMenuOpen={isMenuSheetOpen} onOpenMenu={openMenuSheet} />
          <NavDrawer
            id={menuSheetId}
            isOpen={isMenuSheetOpen}
            onClose={closeMenuSheet}
            /* 시트 맨 위 계정 줄 — 좁은 폭에서 상단 바에서 빠진 밝기 토글이 여기 선다.
               ⚠ 시트가 열릴 때만 마운트된다(NavDrawer) — 헤더의 것과 동시에 두 벌이 화면에 서지 않는다. */
            account={
              <>
                {isCommunityEnabled ? <AuthControl /> : null}
                <ColorSchemeToggle />
              </>
            }
          />
        </>
      ) : null}
    </>
  );
}

const AppHeader = memo(AppHeaderComponent);

export default AppHeader;
