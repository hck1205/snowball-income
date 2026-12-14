import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { NavLink } from 'react-router-dom';
import { color, font, media, radius, shadow, space, subtleScrollbar, zIndex } from '@/shared/styles';

/** 열림 200ms / 닫힘 150ms — 개편 원칙의 모션 대역(150~200ms). 닫힘 값은 NavDrawer.tsx 의 SHEET_EXIT_MS 와 짝이다. */
const ENTER_MS = '200ms';
const EXIT_MS = '150ms';

const scrimIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const scrimOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const sheetIn = keyframes`
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
`;

const sheetOut = keyframes`
  from { transform: translateY(0); }
  to { transform: translateY(100%); }
`;

type PhaseProps = { $phase: 'enter' | 'exit' };

/** 딤 — 누르면 닫힌다. 시트는 모달이라 전 폭에서 뒤를 가린다. */
export const SheetScrim = styled.div<PhaseProps>`
  position: fixed;
  inset: 0;
  z-index: ${zIndex.drawerBackdrop};
  background: ${color.overlay};
  animation: ${({ $phase }) => ($phase === 'enter' ? scrimIn : scrimOut)}
    ${({ $phase }) => ($phase === 'enter' ? ENTER_MS : EXIT_MS)} ease both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/**
 * 전체 메뉴 시트 — **아래에서 올라온다**(2026-12-13 전면 개편: 종전 왼쪽 서랍).
 *
 * 여는 버튼("전체" 탭)이 화면 아래에 있으므로 시트도 아래에서 나와야 방향이 맞는다 — 종전 서랍이
 * 왼쪽 위 햄버거와 짝이었던 것과 같은 이치다.
 *
 * 높이는 내용만큼, 상한은 화면에서 위 48px 을 남긴 값이다. 위에 남는 딤이 "뒤에 화면이 있다 —
 * 누르면 돌아간다"를 말한다. 전체 화면으로 덮으면 페이지가 바뀐 것처럼 읽힌다.
 * ⚠ dvh 를 먼저 쓰고 vh 를 폴백으로 둔다. 모바일 브라우저의 주소창이 접히고 펴질 때 vh 는 실제
 *   보이는 높이보다 커서 시트 머리가 화면 밖으로 나간다.
 * ⚠ 태블릿에서는 폭을 640px 로 묶어 가운데에 세운다. 전폭이면 두 열 목록의 칸이 너무 넓어져
 *   아이콘과 라벨만 왼쪽에 몰린 빈 줄이 된다.
 */
export const SheetPanel = styled.div<PhaseProps>`
  position: fixed;
  inset: auto 0 0;
  z-index: ${zIndex.drawer};
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 640px;
  max-height: calc(100vh - ${space[12]});
  max-height: calc(100dvh - ${space[12]});
  margin: 0 auto;
  border-radius: ${radius.xl} ${radius.xl} 0 0;
  background: ${color.surface};
  box-shadow: ${shadow.e3};
  animation: ${({ $phase }) => ($phase === 'enter' ? sheetIn : sheetOut)}
    ${({ $phase }) => ($phase === 'enter' ? ENTER_MS : EXIT_MS)} cubic-bezier(0.2, 0, 0, 1) both;

  &:focus {
    outline: none;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/** 손잡이 — "아래로 내리면 닫힌다"는 시트의 관용 표식. 장식이다(닫기는 버튼·딤·Esc·뒤로가기가 한다). */
export const SheetGrabber = styled.div`
  flex: none;
  width: 36px;
  height: 4px;
  margin: ${space[2]} auto 0;
  border-radius: ${radius.pill};
  background: ${color.borderStrong};
  opacity: 0.5;
`;

/**
 * 시트 머리 — 제목 · 계정 줄 · 닫기. **스크롤되지 않는다.**
 *
 * 🔴 계정 줄이 스크롤 영역 밖에 있어야 한다. 프로필 메뉴(AuthControl 의 팝오버)는 absolute 로
 *    아래로 떨어지는데, 스크롤 컨테이너 안에 두면 그 팝오버가 컨테이너에 잘린다.
 */
export const SheetHead = styled.div`
  flex: none;
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: ${space[2]};
  padding: ${space[3]} ${space[4]} ${space[3]} ${space[5]};
`;

export const SheetTitle = styled.h2`
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  color: ${color.text};
  font-size: ${font.size.xl};
  font-weight: ${font.weight.bold};
  line-height: 1.3;
`;

/** 계정 줄 — 로그인/프로필 · 밝기 토글. */
export const SheetAccount = styled.div`
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: ${space[2]};
`;

export const SheetClose = styled.button`
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-right: -${space[2]};
  padding: 0;
  border: 0;
  border-radius: ${radius.pill};
  background: transparent;
  color: ${color.textSecondary};
  cursor: pointer;

  &:hover {
    background: ${color.surfaceHover};
    color: ${color.text};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: -2px;
  }
`;

export const SheetBody = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  ${subtleScrollbar}
  padding: ${space[1]} ${space[3]} calc(${space[6]} + env(safe-area-inset-bottom, 0px));
`;

export const DrawerNav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: ${space[5]};
  min-width: 0;
`;

export const Group = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space[1]};
  min-width: 0;
`;

/**
 * 묶음 이름("내 자산계획"·"캘린더"…).
 *
 * 🔴 헤더에서는 이 이름이 **누르면 열리는 메뉴**지만 시트에서는 **그냥 소제목**이다. 좁은
 * 화면에서 한 번 더 눌러 펼치게 하면 목적지까지 두 번 눌러야 하고, 시트는 세로로 길어도
 * 되는 자리라 접어 둘 이유가 없다.
 */
export const GroupLabel = styled.h3`
  display: flex;
  align-items: center;
  gap: ${space[2]};
  margin: 0;
  padding: 0 ${space[2]};
  color: ${color.textSecondary};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  line-height: 1.4;

  svg {
    flex: none;
    color: ${color.textMuted};
  }
`;

/**
 * 한 묶음의 목적지 목록 — **두 열**(태블릿 세 열, 아주 좁은 폭 한 열).
 *
 * 한 열이면 목적지 31개가 1,500px 을 넘어 맨 아래 묶음(커뮤니티)까지 세 화면을 굴려야 한다.
 * 두 열이면 절반이다. 긴 라벨("이번 주 미국 증시 일정")은 줄이지 않고 **두 줄로 접는다** —
 * 말줄임으로 자르면 비슷한 이름끼리 구분이 안 된다.
 * ⚠ 아주 좁은 폭(≤379)에서는 한 열로 돌아간다. 두 열이면 칸이 150px 아래로 내려가 대부분의
 *   라벨이 두 줄이 된다.
 */
export const GroupLinks = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2px ${space[1]};

  ${media.down('mobileNarrow')} {
    grid-template-columns: minmax(0, 1fr);
  }

  /* 태블릿에서는 시트가 640px 까지 넓어진다 — 세 열이면 칸이 200px 이라 가장 긴 라벨도 한 줄에 든다. */
  ${media.up('mobileWide')} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

/**
 * 목적지 한 칸.
 *
 * ⚠ 칸 전체가 누르는 자리다(높이 48px) — 좁은 화면에서 글자 폭만 대상이면 손가락이 자주 빗나간다.
 */
export const DrawerLink = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: ${space[2]};
  min-width: 0;
  min-height: 48px;
  padding: ${space[1]} ${space[2]};
  border-radius: ${radius.md};
  color: ${color.text};
  font-size: ${font.size.md};
  font-weight: ${font.weight.medium};
  line-height: 1.3;
  text-decoration: none;

  &:hover {
    background: ${color.surfaceHover};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: -2px;
  }

  svg {
    flex: none;
    color: ${color.textMuted};
  }

  /*
   * 🔴 현재 위치는 **면 + 굵기 + 색** 셋으로 말한다. 색 하나로만 말하면 색각 이상에서 사라진다
   * (이 레포 공통 규율).
   */
  &.active {
    background: ${color.brandSubtle};
    color: ${color.brandText};
    font-weight: ${font.weight.bold};

    svg {
      color: currentColor;
    }
  }
`;

/** 링크 글자 — 길면 두 줄로 접는다(자르지 않는다). 낱말 중간에서 끊지 않는다. */
export const DrawerLinkLabel = styled.span`
  min-width: 0;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;
