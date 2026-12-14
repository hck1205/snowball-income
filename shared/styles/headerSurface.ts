import { color, media, shadow, space } from './tokens';

/**
 * ── 앱 틀(헤더 · 하단 탭바) 공통 레시피 ──────────────────────────────────────────
 *
 * 앱의 헤더는 **`components/AppHeader` 한 벌뿐이다**(2026-07-29 통합 — 그전에는 시뮬레이터·커뮤니티·
 * 티커 셸이 같은 형태를 세 곳에 복제하고 있었다). 아래 레시피들은 그 한 벌이 쓰는 조각이고,
 * 헤더를 다시 손으로 조립하지 못하게 `test/shared/appHeaderSingleSource.test.ts` 가 잠근다.
 * 안쪽 컨테이너의 좌우 여백만 각 페이지 본문 컨테이너에 맞춰 소비처가 정한다(`AppHeader` 의 `contentGutter`).
 *
 * 2026-12-13 전면 개편(`docs/redesign/BRIEF.md` §3)으로 틀이 이렇게 바뀌었다. 지면 쪽 규약은
 * `docs/redesign/SHELL.md` 에 있다.
 *
 *   ≥1024  한 줄 고정 헤더 64px — 로고 · 내비 7칸 · 컨트롤
 *   ≤1023  상단 바 56px(로고 · 로그인 · 더보기) + **하단 탭바 56px**(홈 · 계산기 · 종목 · 캘린더 · 전체)
 */

/**
 * 헤더 실제 높이를 담는 CSS 변수 이름. `AppHeader` 가 마운트/리사이즈마다 실측해
 * `document.documentElement` 에 발행한다.
 *
 * 헤더 아래에 붙는 sticky 요소(티커 상세 목차 바 · 시뮬레이터 설정 도크)는 **높이를 하드코딩하지 말고**
 * 이 변수를 쓴다. 예전에는 티커 셸이 `--tk-header-h: 88px` 로 헤더 높이를 *확정*해 두고 있었는데,
 * 헤더 구성이 바뀔 때마다 그 숫자가 조용히 낡았다(56 → 80 → 88px 로 세 번 고쳐 쓴 이력).
 */
export const APP_HEADER_HEIGHT_VAR = '--sb-app-header-h';

/**
 * 위 변수를 CSS 길이로 쓰는 형태. 폴백 64px 은 **JS 가 아직 실측을 발행하지 못한 첫 페인트에서만**
 * 쓰인다 — 실측치는 ≥1024 에서 64px 대, ≤1023 에서 56px 대다. 큰 쪽을 폴백으로 둔다
 * (작게 잡으면 sticky 요소가 한 프레임 헤더 뒤로 숨는다).
 */
export const appHeaderHeight = `var(${APP_HEADER_HEIGHT_VAR}, 64px)`;

/** 헤더 줄 높이 — 넓은 폭(≥1024) / 좁은 폭(≤1023). 헤더 높이의 **단일 조절점**이다. */
export const APP_HEADER_ROW_HEIGHT = { wide: '64px', narrow: '56px' } as const;

/**
 * 하단 탭바가 차지하는 높이를 담는 CSS 변수(2026-12-13 신설).
 *
 * 발행처는 `components/BottomTabBar` 하나다(문서 루트에 CSS 로 선언한다 — JS 실측이 아니다).
 * 값은 탭바가 보이는 폭(≤1023)에서 `56px + env(safe-area-inset-bottom)`, 그 밖에서는 `0px` 이다.
 * 탭바가 마운트되지 않은 화면에서는 변수 자체가 없으므로 **반드시 아래 폴백 형태로 읽는다.**
 *
 * 🔴 화면 아래에 고정되는 것(고정 행동 바 · 맨 위로 버튼 · 스낵바)은 `bottom` 에 이 값을 더한다.
 *    더하지 않으면 좁은 폭에서 탭바 밑에 깔린다. 규약 전문은 `docs/redesign/SHELL.md`.
 */
export const BOTTOM_NAV_HEIGHT_VAR = '--sb-bottom-nav-height';

/** 위 변수를 CSS 길이로 쓰는 형태. 탭바가 없으면 0px. */
/**
 * **조밀 구간** — 한 줄 헤더가 서는 가장 좁은 대역(1024~1199px).
 *
 * 이 대역에서는 내비 7칸 · 로고 · 컨트롤이 969px 안에 들어가야 한다. 실측(2026-12-13, 로그아웃 상태):
 * 칸을 그대로 두면 내비가 716px 을 요구하는데 남는 폭은 615px 이다. 그래서 이 대역에서만
 * 칸의 화살표를 걷고 · 칸 패딩을 줄이고 · 워드마크를 한 단 낮추고 · 로그인한 사용자의 이름을 접는다.
 * 🔴 넷은 한 묶음이다. 하나만 되돌리면 1024px 에서 마지막 칸이 가로 스크롤 뒤로 숨는다.
 * ⚠ 토큰(BREAKPOINT)에 1199 가 없어 여기서 문자열로 든다 — 헤더 밖에서 쓰지 마라.
 */
export const headerCompactRange = '@media (min-width: 1024px) and (max-width: 1199px)';

export const bottomNavHeight = `var(${BOTTOM_NAV_HEIGHT_VAR}, 0px)`;

/** 탭바 줄 자체의 높이(safe-area 제외). */
export const BOTTOM_NAV_ROW_HEIGHT = '56px';

/**
 * 상단 헤더 서피스(불투명) — 글래스의 **폴백/기반 레이어**.
 *
 * 🔴 **여기에 브랜드 틴트를 되돌리지 마라**(2026-08-03). 화면 맨 위에서 정체성을 말하는 장치는
 * 페이지 hue 레일 하나다 — 헤더 면까지 색을 가지면 두 색이 동시에 말한다.
 *
 * ⚠ **여기에 `backdrop-filter`를 넣지 말 것** — 이 변형의 존재 이유가 "블러 없는 안전판"이다.
 * `backdrop-filter`가 `none`이 아닌 요소는 **absolute/fixed 자손의 컨테이닝 블록**이 되고
 * (Filter Effects L2) **새 스태킹 컨텍스트**도 만든다. 층위 규칙은 `tokens.ts`의 `zIndex` 주석 참고.
 */
export const headerSolidSurface = `
  background: ${color.surfaceGlassFallback};
  box-shadow: ${shadow.e1};
`;

/**
 * 틀의 경계선 — 헤더 아래 / 탭바 위의 1px.
 *
 * 🔴 border 가 아니라 **box-shadow** 다. border 는 상자 높이에 1px 을 더해 헤더가 65px, 탭바가 57px 이
 *    된다(실측 2026-12-13) — 높이를 변수로 내보내는 요소라 1px 이 그대로 소비처의 어긋남이 된다.
 */
export const shellHairline = (edge: 'top' | 'bottom') =>
  `box-shadow: 0 ${edge === 'top' ? '-1px' : '1px'} 0 ${color.border};`;

/**
 * 위 기본형 + 서리유리 승격 — **sticky/fixed 오버레이 전용**(소비처: 앱 헤더 · 하단 탭바).
 *
 * 쓸 수 있는 조건 2가지 — 둘 다 만족해야 한다.
 * 1. **`position: fixed` 자손이 없을 것.** 블러 요소가 그 자손의 컨테이닝 블록이 되어 화면 밖으로 밀려난다.
 * 2. **자체 `z-index`로 층위를 확정할 것**(`zIndex.headerSurface`). 블러가 만드는 스태킹 컨텍스트에
 *    헤더 안 팝오버(`z-index: dropdown`)가 갇히므로, 헤더 자신이 dropdown보다 높은 층에 서야 한다.
 */
export const headerGlassSurface = `
  ${headerSolidSurface}

  @supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
    background: ${color.surfaceGlass};
    -webkit-backdrop-filter: blur(14px) saturate(1.35);
    backdrop-filter: blur(14px) saturate(1.35);
  }
`;

/**
 * 헤더 안쪽 레이아웃 — **한 줄**. 슬롯은 이름(grid-area)으로 자리를 잡는다.
 *
 *   ≥1024   logo │ brand │ nav(남는 폭) │ actions      높이 64px
 *   ≤1023   logo │ brand(남는 폭) │ actions            높이 56px — 내비는 하단 탭바와 전체 메뉴 시트가 맡는다
 *
 * ## 2026-12-13 — 두 줄 헤더를 한 줄로 되돌렸다 (사용자 지시: 전면 개편)
 * 2026-08-02 에 한 줄을 버린 이유는 "메뉴 8칸이 남는 폭에 안 들어가 가로 스크롤 뒤로 숨는다"였다.
 * 그 전제를 이렇게 풀었다 — ①칸이 7개로 줄었고 ②칸에서 아이콘을 걷어 라벨+화살표만 남겼고
 * ③로고가 88px → 32px 이 됐다. 대신 얻는 것은 첫 화면 40px 이다(헤더 105px → 64px).
 * 🔴 칸을 늘리거나 칸에 아이콘을 되돌리기 전에 **1024px 에서 내비가 넘치지 않는지 실측하라**
 *    (tools/dev/uiprobe.mjs --overflow). 스크롤로 숨는 메뉴는 사용자에게 아무 신호를 주지 않는다.
 *
 * 🔴 왜 flex 가 아니라 grid 인가 — 트랙을 이름으로 고정하면 슬롯 내용이 화면마다 달라져도
 * (상태 배지 · 로그인 여부) 나머지 자리가 밀리지 않는다.
 *
 * ⚠ 이 주석 아래 템플릿 안에는 백틱을 쓰지 마라(Emotion 템플릿 리터럴이 끊긴다).
 */
export const headerControlsGrid = `
  display: grid;
  align-items: center;
  min-width: 0;
  height: ${APP_HEADER_ROW_HEIGHT.wide};
  grid-template-columns: auto auto minmax(0, 1fr) auto;
  grid-template-areas: 'logo brand nav actions';
  column-gap: ${space[2]};

  ${media.down('headerStack')} {
    height: ${APP_HEADER_ROW_HEIGHT.narrow};
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas: 'logo brand actions';
  }
`;
