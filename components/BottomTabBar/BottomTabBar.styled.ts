import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import {
  BOTTOM_NAV_HEIGHT_VAR,
  BOTTOM_NAV_ROW_HEIGHT,
  bottomNavHeight,
  color,
  font,
  headerSolidSurface,
  media,
  radius,
  shellHairline,
  space,
  zIndex
} from '@/shared/styles';

/**
 * 탭바가 문서에 내보내는 것 둘 — **높이 변수**와 **본문 아래 여백**.
 *
 * 🔴 변수는 JS 실측이 아니라 CSS 선언이다. 탭바가 보이는 폭(≤1023)에서만 값이 있고 그 밖에서는
 *    0px 이라, 소비처가 폭을 따로 물을 필요가 없다. 탭바가 마운트되지 않은 화면에서는 선언 자체가
 *    없으므로 소비처는 폴백과 함께 읽는다(shared/styles 의 bottomNavHeight).
 * 🔴 body 아래 여백이 없으면 문서의 마지막 줄(푸터 고지)이 탭바에 가린다.
 * ⚠ 인쇄에서는 탭바가 없으므로 여백도 0 이다.
 */
export const bottomTabBarGlobalStyle = css`
  :root {
    ${BOTTOM_NAV_HEIGHT_VAR}: 0px;
  }

  ${media.down('headerStack')} {
    :root {
      ${BOTTOM_NAV_HEIGHT_VAR}: calc(${BOTTOM_NAV_ROW_HEIGHT} + env(safe-area-inset-bottom, 0px));
    }
  }

  body {
    padding-bottom: ${bottomNavHeight};
  }

  @media print {
    :root {
      ${BOTTOM_NAV_HEIGHT_VAR}: 0px;
    }
  }
`;

/**
 * 하단 탭바 — ≤1023 에서 화면 아래에 고정되는 다섯 칸.
 *
 * 층위는 헤더와 같은 zIndex.headerSurface(30)다. 본문·sticky 요소(≤10)보다 높고 드로어·시트
 * (55~60)보다 낮아, 설정 드로어나 전체 메뉴 시트가 열리면 그 아래에 깔린다.
 *
 * ⚠ 불투명 면을 쓴다(글래스 아님). 탭바 뒤로 본문 글자가 비치면 라벨(12px)이 읽기 어려워지고,
 *   backdrop-filter 는 저사양 기기에서 스크롤마다 다시 그려지는 가장 비싼 면이 된다.
 * ⚠ 위쪽 경계는 선 하나다. 그림자는 위로 번져 본문 마지막 줄을 흐린다.
 */
export const TabBarRoot = styled.nav`
  position: fixed;
  inset: auto 0 0;
  z-index: ${zIndex.headerSurface};
  display: block;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  ${headerSolidSurface}
  ${shellHairline('top')}

  /*
   * 넓은 폭에서는 숨는다 — 그 폭의 내비는 헤더 한 줄이 맡는다.
   * ⚠ 기본값이 보임이고 넓은 폭에서 끄는 방향이다. 미디어 쿼리를 평가하지 않는 환경(테스트)에서
   *   탭바가 접근성 트리에 남아 있어야 계약을 검사할 수 있다.
   */
  ${media.up('headerStack')} {
    display: none;
  }

  @media print {
    display: none;
  }
`;

export const TabList = styled.ul`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  max-width: 640px;
  height: ${BOTTOM_NAV_ROW_HEIGHT};
  margin: 0 auto;
  padding: 0 ${space[1]};
  list-style: none;
`;

export const TabItem = styled.li`
  display: flex;
  min-width: 0;
`;

/**
 * 탭 한 칸의 생김새 — 링크(목적지 넷)와 버튼("전체")이 공유한다.
 *
 * 터치 타깃은 칸 전체다: 폭은 화면의 1/5(320px 에서 62px), 높이는 줄 높이 56px — 48px 기준을 넘는다.
 *
 * 🔴 현재 위치는 **색 + 굵기 + 위쪽 막대** 셋으로 말한다. 색 하나로만 말하면 색각 이상에서 사라진다
 *    (이 레포 공통 규율). 막대는 모양 채널이라 흑백으로 봐도 남는다.
 */
const tabStyle = `
  position: relative;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  min-height: 48px;
  padding: 0;
  border: 0;
  border-radius: ${radius.md};
  background: transparent;
  color: ${color.textMuted};
  font-family: inherit;
  font-size: ${font.size.xs};
  font-weight: ${font.weight.medium};
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: color 150ms ease;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 50%;
    width: 24px;
    height: 3px;
    border-radius: ${radius.pill};
    background: ${color.brand};
    transform: translateX(-50%) scaleX(0);
    transition: transform 150ms ease;
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: -4px;
  }

  &[aria-current],
  &[aria-expanded='true'] {
    color: ${color.brandText};
    font-weight: ${font.weight.bold};
  }

  &[aria-current]::before,
  &[aria-expanded='true']::before {
    transform: translateX(-50%) scaleX(1);
  }

  @media (hover: hover) {
    &:hover {
      color: ${color.text};
    }

    &[aria-current]:hover,
    &[aria-expanded='true']:hover {
      color: ${color.brandText};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &::before {
      transition: none;
    }
  }
`;

export const TabLink = styled(Link)`
  ${tabStyle}
`;

export const TabButton = styled.button`
  ${tabStyle}
`;

/** 탭 라벨 — 한 줄. 넘치면 말줄임(다섯 칸이 320px 에서도 세 글자를 담는다). */
export const TabLabel = styled.span`
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;
