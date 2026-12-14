import styled from '@emotion/styled';
import { Link, NavLink } from 'react-router-dom';
import { color, font, headerCompactRange, media, radius, shadow, space, subtleScrollbar } from '@/shared/styles';

/**
 * 전역 nav 랜드마크 — 브랜드 링크(+ 선택적으로 라우트 링크)를 한 줄로.
 *
 * 앱 헤더(`AppHeader`)는 **브랜드만**(`withLinks={false}`) 넘긴다 — 라우트 링크는 헤더가 자기
 * 그리드 트랙(`NavSlot`)에 따로 배치하기 때문이다. 그때 이 요소는 워드마크 딱 하나를 감싸는
 * 껍데기이므로 **자기 콘텐츠 폭만** 차지해야 한다(`$brandOnly`).
 *
 * ⚠ 예전에는 여기가 항상 `1fr auto 1fr` 3컬럼이었고, 브랜드만 있어도 빈 트랙이 자리를 먹어
 * 101px 워드마크가 **225px** 을 차지했다(실측). 한 줄 헤더에서는 그 124px 이 그대로 메뉴 폭을
 * 깎는다 — 링크를 함께 그릴 때만 3컬럼을 쓴다.
 */
export const Nav = styled.nav<{ $brandOnly?: boolean }>`
  display: ${({ $brandOnly }) => ($brandOnly ? 'inline-flex' : 'grid')};
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: ${({ $brandOnly }) => ($brandOnly ? '0' : space[3])};
  min-width: 0;

  ${media.down('drawer')} {
    display: ${({ $brandOnly }) => ($brandOnly ? 'inline-flex' : 'flex')};
    align-items: center;
  }
`;

/** 브랜드(워드마크) 공통 레이아웃 — 링크(Brand)와 비링크 폴백(BrandFallback)이 공유한다. */
const brandLayout = `
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  /* 그리드 1열에서 좌측 고정 — stretch되면 클릭 영역이 빈 공간까지 넓어진다. */
  justify-self: start;
`;

/** 워드마크를 감싸는 홈(`/`) 링크 — 워드마크 텍스트가 곧 이 링크의 접근명이다. */
export const Brand = styled(Link)`
  ${brandLayout}
  text-decoration: none;
  border-radius: ${radius.sm};

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }
`;

/**
 * Router 컨텍스트가 없는 렌더(일부 단위 테스트/비라우터 임베드)용 브랜드 폴백 — 비링크 span.
 * 프로덕션은 루트가 RouterProvider라 항상 링크(Brand)를 쓴다.
 */
export const BrandFallback = styled.span`
  ${brandLayout}
`;

/**
 * 브랜드 워드마크("Hungry Hippo") — **심볼 아이콘 없이 텍스트 단독**(2026-07-27 확정).
 * `as='h1'`(시뮬레이터)이면 랜드마크 제목을 겸하므로 margin을 0으로 리셋한다.
 *
 * ── 폭 실측 (2026-08-03, `tools/fonts/.cache/GmarketSansBold.otf` 의 hmtx 직접 읽음, unitsPerEm 1000.
 *    캐시가 없으면 `node tools/fonts/build.mjs` 가 원본을 다시 받아 그 자리에 둔다) ──
 * 라틴은 글자마다 자폭이 다르므로 "한 글자 = n em" 으로 곱할 수 없다. 12자 합산:
 *   H .868 · u .696 · n .691 · g .735 · r .506 · y .653 · ␠ .280 · H .868 · i .312 · p .735 · p .735 · o .696
 *   = **7.775em**, 자간 -0.02em × 12자 = -0.24em → **7.535em**
 *  - 17px → **128.1px**
 *  - 15px → **113.0px**
 *
 * 🔴 **폭이 줄지 않고 늘었다.** 구 한글 표기("스노우볼 인컴" = 한글 0.962em×6 + 공백 0.28em = 6.052em,
 * 자간 -0.14em → 5.912em → 17px 100.5px · 15px 88.7px)보다 **+27.6px / +24.3px** 다. 라틴 소문자 한 자는
 * 한글보다 좁지만 12자 대 7자라 자수가 이긴다.
 *
 * 그럼에도 크기를 줄이지 않는다 — **이 JSDoc 이 원래 지키던 예산이 이미 사라졌기 때문**이다.
 * 그 예산은 `brand │ nav │ actions` **한 줄 헤더** 전제였는데, 2026-08-02 에 헤더가 모든 폭에서
 * 두 줄이 됐다(`shared/styles/headerSurface.ts` 의 헤더 그리드 레시피 — 이름을 그대로 적지 않는 이유는
 * `test/shared/appHeaderSingleSource.test.ts` 가 그 식별자의 등장 파일을 소스 문자열로 세기 때문이다).
 * 지금 브랜드 줄은 `minmax(0, 1fr) auto` 로 **브랜드와 우측 컨트롤 둘뿐**이라 nav 8칸과 폭을 다투지 않는다.
 * 가장 좁은 실사용 폭 360px 개략 산식: 거터 12px×2 → 안쪽 336, 우측 컨트롤 묶음 ≈136, 컬럼 갭 8
 * → 브랜드 트랙 ≈192px 에 128.1px 이 들어간다. (≈136 은 추정이다 — 확정은 `npm run headerprobe` 실측.)
 *
 * ── 크기를 키우지 않은 근거 ──
 * 같은 font-size 에서 라틴은 한글보다 **작게 읽힌다**: OS/2 capHeight 0.700em · xHeight 0.500em 인데
 * 한글 잉크는 약 0.80em 이다(`shared/styles/heroTitleRow.ts` 가 실측한 display 잉크중심 +0.100em →
 * 라인박스 중심 0.30em + 0.10 = 0.40em 이 잉크 중심이고 한글은 디센더가 사실상 없으므로 0~0.80em).
 * 17px 에서 cap 11.9px vs 구 한글 잉크 13.6px → **약 13% 작아 보인다.**
 * 광학 패리티는 17 × 0.80 / 0.70 ≈ **19px**(폭 143.2px)인데, 그건 폭을 한 번 더 +15px 늘리는 결정이라
 * 계산이 아니라 실브라우저 실측으로 정할 값이다. 올릴 거면 `npm run headerprobe` 를 먼저 돌려라 —
 * 필요한 산수는 여기 다 남겨 뒀다.
 *
 * mobileWide↓ 15px 단계는 이제 **폭 계산의 결과가 아니라 여유 마진**이다(192px 트랙에 113.0px).
 * 브랜드 줄에는 클라우드 동기화 배지가 함께 서고(`AppHeader.styled.ts` 의 `LeadingSlot`),
 * 그게 줄바꿈하면 헤더가 높아진다 — 가장 좁은 구간에서만 한 단계 낮춰 그 여지를 남긴다.
 */
export const BrandWordmark = styled.span`
  margin: 0;
  font-family: ${font.display};
  font-size: 17px;
  font-weight: ${font.weight.bold};
  letter-spacing: -0.02em;
  line-height: 1.2;
  white-space: nowrap;
  text-align: left;

  /* 한 줄 헤더의 조밀 구간 — 내비 7칸에 폭을 내준다(shared/styles 의 headerCompactRange 주석). */
  ${headerCompactRange} {
    font-size: 15px;
  }

  ${media.down('mobileWide')} {
    font-size: 15px;
  }

  /*
   * 아주 좁은 폭에서 한 단 더 줄인다(2026-08-09).
   *
   * 같은 폭에서 로고 그림이 이미 빠졌는데도(AppHeader.styled 의 logoSlotStyle) 320px 여유가
   * **2px** 밖에 안 남았고, 300px 이하는 여전히 겹쳤다. 15 → 14px 은 한 단이지만 워드마크가
   * 113 → 105px 로 줄어 여유가 8px 늘고, 그만큼 폰트 폴백으로 글자가 넓어져도 버틴다.
   *
   * ⚠ 더 줄이지 마라. 13px 아래는 브랜드가 본문 글씨보다 작아져 헤더에서 이름이 안 읽힌다.
   *   그보다 좁은 폭이 문제라면 폰트가 아니라 **무엇을 뺄지**를 정해야 한다
   *   (후보: 테마·더보기를 서랍으로).
   */
  ${media.down('mobileNarrow')} {
    font-size: 14px;
  }
`;

/**
 * 워드마크 두 파트(앞 낱말 "Hungry" · 뒷 낱말 "Hippo")가 **공유하는 단일 헬퍼**. 그라디언트 텍스트는
 * 세 환경에서 글자를 통째로 지우므로 폴백 3종이 한 세트다 — 회귀 시 여기 한 곳만 고친다.
 *
 *  ① `background-clip: text` 미지원 → 단색
 *  ② Windows 고대비(forced-colors) → 투명 텍스트가 사라진다 → 시스템 전경색
 *  ③ 인쇄 → 배경 이미지를 안 그리는 엔진이 있어 백지로 나간다 → 단색
 *
 * `background-size: 135%`는 hex를 바꾸지 않고 밝은 끝 stop을 글자 밖으로 미는 레버다
 * (presets.ts `buildWordmarkGradient` JSDoc이 남긴 방법 — 글자 안에는 그라디언트의 0~74%만
 * 렌더돼 라이트 테마 헤더에서 끝이 흐려지는 정도를 줄인다. 선언 hex 불변 → 회귀 플로어 테스트 그대로).
 *
 * **이 레버는 라이트를 위한 것인데 전 테마에 건다 — 일부러 그렇게 뒀다.**
 *  - 라이트는 밝은 끝이 최악 지점이라 이득이 실측된다: 헤더 표면 위 끝 stop 1.57~1.79 → 1.72~1.97.
 *  - 다크는 두 낱말 모두 램프가 뒤집혀 **최악 지점이 x=0의 첫 stop**이고(전 프리셋 최저: 앞 낱말
 *    brand300 6.98 / 뒷 낱말 teal400 7.19), 그 픽셀은 background-size와 무관하게 항상 렌더된다 →
 *    다크 최저는 레버 유무와 동일하다(플로어 6.9). 레버가 깎는 건 밝은 끝(9.26 → 8.66)뿐이라
 *    **대비 손실이 아니라 램프 폭 26% 압축**이고, 두 stop이 한 칸 차이(#79c5e6→#aadcf2)라
 *    15~17px 워드마크에서는 사실상 단색으로 읽힌다.
 *  - 반면 라이트에만 걸려면 이 앱의 모드 판정을 여기서 세 갈래로 복제해야 한다
 *    (`@media (prefers-color-scheme: dark)` + `:root[data-theme='light'] &` + `:root[data-theme='dark'] &`
 *    — 티커 상세 styled/ 선례). 장식 한 줄 때문에 모드 판정이 한 곳 더 생기면 나중에 모드
 *    해석이 바뀔 때 여기만 조용히 뒤처진다. **이득(눈에 안 보이는 26%) < 비용(영구 분기 3개)** 이라
 *    전 테마 적용을 유지한다.
 */
const wordmarkGradientText = (gradient: string, solid: string) => `
  background-image: ${gradient};
  background-size: 135% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  /*
   * 🔴 **글자 아랫부분이 잘려 보이던 것의 수리**(2026-08-07 모바일 사용자 신고).
   *
   * background-clip: text 는 그라디언트를 이 요소의 **배경 상자 안에서만** 칠한다. 워드마크의
   * 줄 상자는 15px/18px 로 빡빡한데 display 서체(Gmarket Sans)의 글자 잉크는 그보다 아래로
   * 내려간다 — 배경 상자 밖으로 나간 부분은 그라디언트가 안 칠해지고, 글자색이 transparent 라
   * 아예 **사라진다**. 사용자에게는 "아랫부분이 살짝 잘린" 것으로 보인다.
   *
   * 인라인 요소의 padding 은 **배경 상자를 넓히지만 줄 상자 높이는 바꾸지 않는다** — 그래서
   * 이 한 줄이 레이아웃을 1px 도 건드리지 않고 잉크를 덮는다.
   * 🔴 line-height 를 올려 고치지 마라. 헤더는 실측 119px 이고 계약 상한이 120px 이라
   *   줄 높이를 키우면 그 자리에서 상한을 넘는다(tools/dev/headerprobe.mjs).
   * ⚠ 세로 방향만 준다. 좌우로 주면 두 낱말 사이 간격이 벌어져 한 낱말로 안 읽힌다.
   */
  padding-block: 0.14em;

  @supports not ((background-clip: text) or (-webkit-background-clip: text)) {
    background-image: none;
    color: ${solid};
  }

  @media (forced-colors: active) {
    background-image: none;
    color: CanvasText;
  }

  @media print {
    background-image: none;
    color: ${solid};
  }
`;

/**
 * 워드마크 앞 낱말("Hungry") — 아이스 블루 램프.
 *
 * 이름은 2026-08-03 브랜드 교체 때 `WordmarkSnow` → `WordmarkLead` 로 바꿨다. 구 이름은 옛 제품명의
 * 첫 낱말("스노우볼")을 그대로 딴 것이라 새 이름에서는 아무것도 가리키지 않고, 레포의 "눈덩이/스노우볼
 * 비유 전 표면 금지" 규칙과도 어긋난다. 계산 엔진 식별자(`SnowballSimulation` 등)처럼 **보호되는
 * 이름이 아니다** — 순수 표현 계층이고 쓰는 곳이 이 파일과 `PrimaryNav.tsx` 둘뿐이라 diff 도 6줄이다.
 *
 * ⚠ 색 토큰(`color.gradientWordmarkSnow` · `wordmarkSnowSolid`)은 이름을 **일부러 그대로 뒀다**
 *   (2026-08-03 최종 스윕 판단). 여기 styled 심볼과 달리 그쪽은 CSS 변수명(`--sb-gradient-wordmark-snow`)
 *   까지 딸려 있어 8프리셋 × light/dark 토큰 맵과 `contrast.test.ts` 의 키 동등성 검사가 함께 움직여야 한다 —
 *   순수 식별자라 사용자에게 보이지 않는데 diff 만 커진다. 대신 `shared/styles/semantic.ts` ·
 *   `presets/sharedTokens.ts` 주석에 "이름은 구 제품명 잔재, 값은 앞/뒷 낱말"이라고 명시해 뒀다.
 */
export const WordmarkLead = styled.span`
  ${wordmarkGradientText(color.gradientWordmarkSnow, color.wordmarkSnowSolid)}
`;

/** 워드마크 뒤 낱말("Hippo") — 틸→그린(액센트 축). 이름 근거는 위 `WordmarkLead` 참고. */
export const WordmarkTail = styled.span`
  ${wordmarkGradientText(color.gradientWordmarkIncome, color.wordmarkIncomeSolid)}
`;

/**
 * 라우트 메뉴 스크롤 컨테이너(nav 랜드마크) — 한 줄 헤더(≥1024)의 가운데 트랙에 선다.
 *
 * 가로 스크롤은 **최후 방어선**이다. 7칸이 1024px 에서 넘치지 않도록 칸을 조밀하게 잡았고
 * (라벨 + 화살표, 아이콘 없음) 실측으로 확인했다 — 그래도 글꼴 폴백·확대로 넘치면 잘리지 않고 스크롤된다.
 * 좌우 2px 는 포커스 링이 스크롤 클리핑에 잘리지 않게 하는 최소값이다.
 */
export const NavScroller = styled.nav`
  width: 100%;
  display: flex;
  min-width: 0;
  overflow-x: auto;
  padding: ${space[1]} 2px;
  -webkit-overflow-scrolling: touch;
  ${subtleScrollbar}
`;

export const NavItems = styled.div<{ $scrollRow?: boolean }>`
  display: inline-flex;
  align-items: center;
  /* 그리드 2열의 정중앙에 놓는다(Nav 주석 참고). drawer↓ flex 폴백에선 무시된다. */
  justify-self: center;
  /* 칸 사이 간격. 칸 안쪽 패딩이 이미 숨통을 주므로 2px 만 둔다 — 1024px 에서 7칸이 들어가는 값이다. */
  gap: 2px;
  min-width: 0;

  /*
   * 헤더 메뉴 줄 — **내용 폭 그대로, 남는 폭의 가운데**에 선다(2026-12-13 한 줄 헤더).
   *
   * 🔴 가운데 정렬은 auto 마진으로 한다. justify-content: center 는 넘친 왼쪽을 잘라 스크롤로도
   *    못 닿게 만든다 — auto 마진은 넘치면 0 으로 떨어져 줄이 왼쪽부터 스크롤된다.
   * ⚠ 종전(두 줄 헤더)에는 space-between 으로 전폭에 흩었다. 한 줄에서는 칸이 흩어지면 로고·컨트롤과
   *   간격이 같아져 덩어리가 안 읽힌다 — 내비는 한 묶음으로 붙어 있어야 한다.
   */
  ${({ $scrollRow }) =>
    $scrollRow
      ? `
    flex: 0 0 auto;
    margin-inline: auto;
    flex-wrap: nowrap;
  `
      : ''}
`;

/**
 * ── 활성 표기 스타일(현재 위치) — **옅은 브랜드 면 + 굵기 + 색** ──────────────────────────
 *
 * 활성 표기를 한 블록에 모아 둔다(다른 안으로 갈아끼울 때 여기만 바꾸면 된다).
 * 🔴 채널이 셋이다(면 · 굵기 · 색). 색 하나로만 말하면 색각 이상에서 사라진다(이 레포 공통 규율).
 *
 * 2026-12-13 전면 개편으로 **꽉 채운 브랜드 pill 에서 옅은 면으로** 내렸다. 한 줄 헤더에서는 내비가
 * 로고·로그인 버튼과 같은 줄에 서는데, 채움 pill 은 그 줄에서 주 행동 버튼처럼 읽힌다 — 현재 위치는
 * "누르라"가 아니라 "여기 있다"라서 한 단 조용해야 한다. 전체 메뉴 시트·목록 안의 활성 표기와도
 * 같은 말(brandSubtle + brandText)이 된다.
 */
const navItemActiveStyle = `
  background: ${color.brandSubtle};
  color: ${color.brandText};
  font-weight: ${font.weight.bold};
`;

const navItemActiveHoverStyle = `
  background: ${color.brandSubtleHover};
  color: ${color.brandText};
`;

/**
 * nav 항목 한 칸의 생김새 — **링크(NavItem)와 드롭다운 트리거(NavMenuTrigger)가 공유한다.**
 *
 * 🔴 둘이 같은 줄에 나란히 서므로 여기 한 곳에서만 정한다.
 * ⚠ 높이 40px · 좌우 10px 은 1024px 에서 7칸이 넘치지 않는 값이다. 키우기 전에 실측하라.
 */
const navItemBaseStyle = `
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 0 10px;
  min-height: 40px;
  border-radius: ${radius.md};
  color: ${color.textSecondary};
  font-size: ${font.size.base};
  font-weight: ${font.weight.semibold};
  text-decoration: none;
  white-space: nowrap;
  transition: background-color 150ms ease, color 150ms ease;

  &:hover {
    background: ${color.surfaceHover};
    color: ${color.text};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: -2px;
  }

  ${headerCompactRange} {
    padding: 0 ${space[2]};
  }
`;

/**
 * 라우트 링크(NavLink). 활성 라우트에서 react-router가 `aria-current="page"`와 `.active`를 붙인다.
 * 좁은 화면(mobileWide↓)에선 라벨을 접어 아이콘 버튼이 된다 — 이름은 NavItem의 `aria-label`이 준다.
 */
export const NavItem = styled(NavLink)`
  ${navItemBaseStyle}

  /* 활성(현재 페이지) — 위 navItemActiveStyle 한 블록이 정본. */
  &.active,
  &[aria-current='page'] {
    ${navItemActiveStyle}
  }

  /* 활성 항목 위 hover가 비활성 hover 규칙에 덮이지 않도록(동일 특이도 → 뒤에 선언). */
  &.active:hover,
  &[aria-current='page']:hover {
    ${navItemActiveHoverStyle}
  }
`;

/* ── 묶음 메뉴(드롭다운) ───────────────────────────────────────────────────────
 *
 * nav 항목이 8개에 닿아 "더 늘리려면 접기·묶기를 먼저 설계하라"고 적어 둔 그 설계다
 * (2026-08-02 사용자 결정 — 헤더는 2단 그대로 두고 묶음만 도입).
 *
 * 🔴 트리거는 **목적지가 아니다.** 눌러도 이동하지 않고 메뉴만 연다 — 그래서 `NavLink` 가 아니라
 *   `button` 이고, 활성 표시도 react-router 가 아니라 호출부가 `$active` 로 넘긴다(자식 라우트 중
 *   하나에 있으면 켠다). 링크로 만들면 "포트폴리오"라는 페이지가 있는 것처럼 읽힌다.
 */

export const NavMenuRoot = styled.div`
  position: relative;
  display: inline-flex;
`;

export const NavMenuTrigger = styled.button<{ $active: boolean }>`
  ${navItemBaseStyle}
  border: 0;
  background: transparent;
  cursor: pointer;
  font-family: inherit;

  ${({ $active }) =>
    $active
      ? `
  ${navItemActiveStyle}
  &:hover {
    ${navItemActiveHoverStyle}
  }`
      : ''}
`;

/** 열림 상태를 방향으로도 말한다(색만으로 말하지 않는다). */
export const NavMenuChevron = styled.span<{ $open: boolean }>`
  display: inline-flex;
  opacity: 0.7;
  transition: transform 150ms ease;
  /*
   * 조밀 구간(1024~1199)에서는 화살표를 걷는다(맨 아래 규칙) — 7칸 × 16px 이 그 폭에서 넘침을 만드는 양이다.
   * 열림 상태는 aria-expanded 와 바로 아래에 떨어진 목록이 말한다.
   */
  transform: rotate(${({ $open }) => ($open ? '180deg' : '0deg')});

  ${headerCompactRange} {
    display: none;
  }
`;

/**
 * 펼친 목록.
 *
 * 🔴 **트리거 옆에 절대배치하지 마라 — 잘린다.** nav 줄(`NavScroller`)은 `overflow-x: auto` 인데,
 * CSS 는 한 축이 visible 이 아니면 **다른 축도 auto 로 계산한다**. 즉 세로로도 스크롤 컨테이너라
 * 그 안의 팝오버는 줄 높이(약 40px)에서 잘린다. `overflow-y: visible` 을 덧붙여도 무시된다
 * (그 조합 자체가 auto 로 계산된다 — 스펙이 그렇다).
 *
 * 그래서 이 메뉴는 **body 로 포털**되고 좌표는 트리거의 뷰포트 좌표(`position: fixed`)로 받는다.
 * 위치는 호출부가 인라인 style 로 넘긴다 — 좌표마다 클래스를 새로 만들지 않기 위해서다.
 */
export const NavMenu = styled.div`
  position: fixed;
  z-index: 30;
  display: grid;
  gap: 2px;
  min-width: 13rem;
  /* 좌표 clamp(PrimaryNav 의 syncPosition)와 짝이다: 이쪽이 폭을, 저쪽이 위치를 막는다.
     줄 오른쪽 끝 칸의 목록이 화면 밖으로 나가지 않게 한다. */
  max-width: calc(100vw - ${space[4]});
  padding: ${space[2]};
  /* 테두리 없이 그림자로만 뜬다(개편 원칙: 카드에 테두리를 두르지 않는다). */
  border-radius: ${radius.lg};
  background: ${color.surfaceRaised};
  box-shadow: ${shadow.e3};
`;

/*
 * 🔴 여기 있던 메가메뉴 판(NavMenuColumns/NavMenuSection/NavMenuSectionLabel)은 2026-08-14 에
 *    **걷어냈다.** 자식이 많은 칸 하나만 여러 열로 열게 했더니 형제 중 그 칸만 다르게 동작해
 *    사용자가 배운 규칙이 깨졌다(사용자 신고). 목록이 길어지면 판을 키우지 말고 칸을 나눈다 —
 *    되살리지 마라. 근거는 `PrimaryNav.utils` 상단 주석.
 */

export const NavMenuItem = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  min-height: 40px;
  padding: 0 ${space[3]};
  border-radius: ${radius.sm};
  color: ${color.text};
  font-size: ${font.size.base};
  font-weight: ${font.weight.medium};
  text-decoration: none;
  white-space: nowrap;

  svg {
    flex: none;
    color: ${color.textMuted};
  }

  &:hover {
    background: ${color.surfaceHover};
  }

  /* 현재 위치 — 면 + 굵기 + 색(트리거·전체 메뉴 시트와 같은 말). */
  &.active,
  &[aria-current='page'] {
    background: ${color.brandSubtle};
    color: ${color.brandText};
    font-weight: ${font.weight.bold};

    svg {
      color: currentColor;
    }
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: -2px;
  }
`;

/** 라우트 링크 라벨 — **어떤 폭에서도 숨기지 않는다**(사용자 결정 2026-07-25: 아이콘만 남기지 말 것). */
export const NavLabel = styled.span``;
