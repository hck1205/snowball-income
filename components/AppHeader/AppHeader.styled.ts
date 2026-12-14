import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import {
  headerCompactRange,
  headerControlsGrid,
  headerGlassSurface,
  media,
  pageHue,
  pageHueMix,
  radius,
  shellHairline,
  space,
  zIndex
} from '@/shared/styles';

/**
 * 화면 맨 위 **정체성 레일**의 두께.
 *
 * 🔴 8px 이상으로 올리지 마라. 그 순간 이것은 "선"이 아니라 "면"이 되고, 앱의 모든 화면에 상수로
 * 얹히는 색 면이 하나 생긴다. 절대 배치라 헤더 높이에는 1px 도 더하지 않는다.
 */
const HUE_RAIL_HEIGHT = '3px';

/**
 * 앱 전역 헤더 — 화면 최상단 전폭 sticky 글래스 바. 아래 hairline 하나로만 콘텐츠와 분리한다(카드 아님).
 *
 * 높이는 **≥1024 에서 64px, ≤1023 에서 56px** 이다(2026-12-13 전면 개편 — 종전 두 줄 105px).
 * 높이의 단일 조절점은 `shared/styles/headerSurface.ts` 의 `APP_HEADER_ROW_HEIGHT` 다.
 *
 * 층위는 `zIndex.headerSurface`(30) — `dropdown`(20)보다 **높아야** 한다. 이 헤더는 sticky+z-index와
 * backdrop-filter로 스태킹 컨텍스트를 만들므로 안에 사는 팝오버(더보기 ⋯ / AuthControl)의
 * `z-index: dropdown`은 헤더 층위 밖으로 나가지 못한다. 드로어 계열(55~60)보다는 낮아 시트가 헤더를 덮는다.
 *
 * ⚠ 이 요소는 `backdrop-filter` 를 쓴다 → **`position: fixed` 자손을 두면 안 된다**(블러 요소가 그
 * 자손의 컨테이닝 블록이 되어 화면 밖으로 밀린다, Filter Effects L2). 헤더 안의 팝오버는 전부 absolute다.
 * 하단 탭바와 전체 메뉴 시트가 헤더의 **형제**인 이유가 이것이다(`AppHeader.tsx`).
 */
export const HeaderRoot = styled.header`
  position: sticky;
  top: 0;
  z-index: ${zIndex.headerSurface};
  ${headerGlassSurface}
  ${shellHairline('bottom')}

  /*
   * 화면 맨 위 정체성 레일 — "지금 어느 섹션인가"를 글자를 읽기 전에 말하는 장치다.
   * 색은 페이지 hue 변수 하나(usePageHue 가 라우트마다 발행)를 읽는다.
   * pointer-events 를 끄는 이유는 레일이 브랜드 링크 상단 히트 영역을 가로채지 않게 하기 위해서다.
   */
  &::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    height: ${HUE_RAIL_HEIGHT};
    background: linear-gradient(
      90deg,
      ${pageHue} 0%,
      ${pageHueMix(58, 'transparent')} 44%,
      ${pageHueMix(14, 'transparent')} 100%
    );
    pointer-events: none;
  }
`;

/**
 * 헤더 안쪽 — 슬롯(로고 · 브랜드 · 메뉴 · 컨트롤)을 담는 **한 줄 그리드**.
 * 배치 규칙(≥1024 는 메뉴 포함 / ≤1023 은 메뉴 없음)과 줄 높이는 공용 `headerControlsGrid` 가 소유한다.
 *
 * 좌우 여백은 `contentGutter` 로 받는다. 그 페이지 **본문 컨테이너와 같은 값**이어야 헤더 콘텐츠와
 * 아래 패널들의 좌우 끝선이 정확히 맞는다(두 컨테이너의 max-width 가 1200 으로 같으므로).
 *
 * 🔴 세로 패딩을 주지 마라 — 줄 높이가 고정(64/56px)이라 패딩은 그대로 내용을 깎는다.
 */
export const HeaderInner = styled.div<{ $gutter: string }>`
  ${headerControlsGrid}
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${({ $gutter }) => $gutter};
`;

/**
 * 브랜드 워드마크 + 그 오른쪽 상태 표시(클라우드 동기화).
 *
 * 상태 배지는 **워드마크와 같은 줄, 바로 오른쪽**에 머문다(2026-07-29 사용자 결정).
 * 🔴 줄바꿈하지 않는다 — 헤더 높이가 고정이라 아랫줄로 떨어진 배지는 잘린다. 대신 배지 쪽이 줄어든다
 * (min-width: 0).
 */
export const LeadingSlot = styled.div`
  grid-area: brand;
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: ${space[2]};
  min-width: 0;
  max-width: 100%;
`;

/**
 * 라우트 메뉴 자리 — 브랜드와 컨트롤 사이의 **남는 폭 전부**(트랙이 minmax(0, 1fr)).
 *
 * 🔴 `min-width: 0` 이 없으면 안쪽 스크롤러가 min-content(메뉴를 다 편 폭)로 버텨 **문서가 넓어진다.**
 * 트랙의 minmax(0, 1fr) 과 **둘 다** 있어야 막힌다.
 */
export const NavSlot = styled.div`
  grid-area: nav;
  position: relative;
  display: flex;
  min-width: 0;
  padding-inline: ${space[2]};

  ${headerCompactRange} {
    padding-inline: 0;
  }

  /*
   * 🔴 **≤1023 에서는 숨는다.** 그 폭의 내비는 하단 탭바(components/BottomTabBar)와 거기서 여는
   * 전체 메뉴 시트(components/NavDrawer)가 맡는다. 같은 목적지로 가는 길이 화면 위아래에 둘이면
   * 어느 쪽이 정본인지 알 수 없어진다.
   * ⚠ 경계는 headerControlsGrid 의 nav 트랙이 사라지는 폭과 **같은 값**이어야 한다.
   */
  ${media.down('headerStack')} {
    display: none;
  }
`;

/** 페이지 액션 + 공용 컨트롤(로그인 · 밝기 · 더보기). 오른쪽 끝에 붙는다. 줄바꿈하지 않는다. */
export const Actions = styled.div`
  grid-area: actions;
  justify-self: end;
  display: inline-flex;
  align-items: center;
  gap: ${space[2]};
  flex: 0 0 auto;

  ${media.down('mobileWide')} {
    gap: ${space[1]};
  }
`;

/**
 * 로그인·프로필 자리.
 *
 * 🔴 조밀 구간(1024~1199)에서는 로그인한 사용자의 **이름을 접고 아바타만** 남긴다. 이름은 최대
 * 120px 을 쓰는데 그 폭이 정확히 내비 한 칸 반이다 — 그대로 두면 1024px 에서 마지막 칸(커뮤니티)이
 * 가로 스크롤 뒤로 숨는다. AuthControl 이 ≤640 에서 스스로 하는 것과 같은 접기다(같은 모양: 36px 원).
 * ⚠ 선택자는 AuthControl 의 마크업(트리거 = aria-haspopup=menu 버튼, 이름 = aria-hidden 이 아닌 span)에
 *   기대고 있다. 그쪽 구조를 바꾸면 여기가 조용히 안 먹는다 — 그때는 1024px 로그인 상태를 실측하라.
 */
export const AuthSlot = styled.span`
  display: inline-flex;

  ${headerCompactRange} {
    & > div > [aria-haspopup='menu'] {
      width: 36px;
      padding: 0;
      justify-content: center;
    }

    & > div > [aria-haspopup='menu'] > span:not([aria-hidden]) {
      display: none;
    }
  }
`;

/**
 * 환경 설정 묶음(밝기 토글 · 더보기) — "앱을 어떻게 볼 것인가"의 둘.
 * 묶어 두면 두 개가 함께 움직인다.
 */
export const UtilityGroup = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${space[1]};
  flex: 0 0 auto;
`;

/**
 * 밝기 토글 자리.
 *
 * 🔴 **≤1023 에서는 상단 바에서 빠진다**(2026-12-13). 그 폭의 상단 바는 로고 · 로그인 · 더보기
 * 셋뿐이고, 밝기 전환은 전체 메뉴 시트 맨 위(계정 줄)에 있다 — 기능은 그대로 닿는다.
 * ⚠ display:none 이라 접근성 트리에서도 빠진다. 같은 폭에서 시트의 토글이 그 일을 한다.
 */
export const ThemeSlot = styled.span`
  display: inline-flex;

  ${media.down('headerStack')} {
    display: none;
  }
`;

/**
 * 🔴 **로고는 링크다**(2026-08-05 사용자 지시: 눌러서 시작 화면으로).
 *
 * 접근성: 바로 옆 워드마크가 **이미 홈으로 가는 링크**다. 그래서 이 링크는 접근성 트리에서
 * 감춘다(aria-hidden + tabIndex -1, 호출부 지정) — 그러지 않으면 스크린리더 사용자는
 * 같은 곳으로 가는 링크를 연달아 두 번 듣고, 탭 이동도 한 번 더 걸린다.
 * ⚠ 그래서 이 링크에 라벨을 붙이지 마라.
 */
const logoSlotStyle = `
  grid-area: logo;
  display: inline-flex;
  align-items: center;
  justify-self: start;
  align-self: center;
  border-radius: ${radius.md};
  /* 장식 링크라 밑줄·색을 갖지 않는다 — 그림 자체가 브랜드다. */
  color: inherit;
  text-decoration: none;
`;

export const LogoSlot = styled(Link)`
  ${logoSlotStyle}
`;

/**
 * Router 컨텍스트가 **없는** 렌더용 폴백(일부 단위 테스트·비라우터 임베드).
 * `Link` 는 라우터가 없으면 렌더 단계에서 죽는다. 모양은 링크판과 같은 스타일 문자열을 공유한다.
 */
export const LogoSlotStatic = styled.span`
  ${logoSlotStyle}
`;

/**
 * 헤더 로고 그림 — **금화를 안은 아기 하마**, 32px(2026-12-13 전면 개편: 종전 88px).
 *
 * 한 줄 헤더에서는 로고가 **줄 높이 안에** 선다. 종전 88px 은 두 줄을 가로지르는 트랙이 있어서
 * 가능했던 크기다 — 지금 키우면 키운 만큼 내비가 쓸 폭이 줄어 1024px 에서 메뉴가 넘친다.
 * 🔴 40px 를 넘기지 마라(좁은 폭 줄 높이 56px 안에서 위아래 숨통 8px 이 최소다).
 *
 * ⚠ 첫 화면 상단이라 **eager** 다(호출부 지정). lazy 로 바꾸면 브랜드가 한 박자 늦게 뜬다.
 * ⚠ 장식이다 — 이름은 옆 워드마크가 진다(alt 빈 문자열).
 */
export const BrandHippo = styled.img`
  display: block;
  width: 32px;
  height: 32px;
  object-fit: contain;
  /* 하마가 물에 앉아 있는 구도라 아래를 기준으로 맞춘다(위를 맞추면 물웅덩이가 잘린 듯 뜬다). */
  object-position: bottom center;
`;
