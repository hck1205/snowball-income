import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import {
  CARD_RADIUS,
  CONTROL_HEIGHT,
  appHeaderHeight,
  cardElevation,
  color,
  font,
  hiddenScrollbar,
  media,
  motion,
  radius,
  scrollFadeRight,
  space
} from '@/shared/styles';
import { SHELL_GUTTER } from './metrics';
import { scrollRail } from './motion';

/* -------------------------------------------------------------------------- */
/* 리더 레일(목차) — 데스크톱 사이드 카드 / 모바일 고정 섹션 탭                     */
/* -------------------------------------------------------------------------- */

/**
 * 목차 — 본문 장 + 부록까지 담고, 장에는 번호가 붙고, 데스크톱은 맨 아래에 상시 CTA 가 붙는다.
 *
 * 2026-12-13 개편(BRIEF §4 "섹션 탭 고정"): 좁은 폭에서는 헤더 바로 아래 붙는 **한 줄 pill 탭**이다.
 * 종전에는 줄바꿈 칩이라 390px 에서 두세 줄을 영구히 차지했다 — 한 줄 가로 스크롤로 바꾸고
 * 활성 탭은 뷰가 스스로 보이는 자리로 끌어온다(TickerDetailPage.view 의 useActiveTabIntoView).
 */
export const TocAside = styled.nav`
  position: sticky;
  /* 데스크톱 사이드바 — 앱 헤더 **실측 높이** + 약간의 여백 아래에 붙는다(AppHeader 가 발행). */
  top: calc(${appHeaderHeight} + ${space[3]});
  align-self: start;
  min-width: 0;

  ${media.down('layout')} {
    position: sticky;
    /* ⚠ 앱 헤더 실측 높이에 정확히 맞물린다 — 숫자로 적으면 64 ↔ 56 전환에서 빈 띠가 생긴다. */
    top: ${appHeaderHeight};
    z-index: 5;
    /* 캔버스와 같은 면으로 페이지 가장자리까지 깔아 본문이 탭 뒤로 비치지 않게 한다. */
    margin: 0 calc(-1 * ${SHELL_GUTTER});
    padding: ${space[2]} 0;
    background: ${color.bg};
    box-shadow: 0 1px 0 ${color.border};
  }

  ${media.up('layout')} {
    position: sticky;
    display: grid;
    gap: ${space[3]};
    padding: ${space[4]};
    border-radius: ${CARD_RADIUS};
    ${cardElevation('base')}
    overflow: hidden;

    /*
     * 읽은 분량 진행 레일 — 문서 스크롤 진행도에 매인다(JS 0). 레일 왼쪽 끝에 붙어 자란다.
     * ⚠ 얇은 막대라 반경을 주지 않는다(radiusShape §②). 미지원 브라우저에서는 그냥 꽉 찬 레일.
     */
    &::before {
      content: '';
      position: absolute;
      inset: 0 auto 0 0;
      width: 3px;
      background: var(--tk-gradient);
      transform-origin: 0 0;

      @supports (animation-timeline: scroll(root block)) {
        animation: ${scrollRail} linear both;
        animation-timeline: scroll(root block);
      }
      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    }
  }
`;

/** 레일 머리 — "목차" 라벨 + 장 수. 모바일 탭 줄에서는 자리를 먹으므로 숨긴다. */
export const TocHead = styled.p`
  margin: 0;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: ${space[2]};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  color: ${color.text};

  ${media.down('layout')} {
    display: none;
  }
`;

export const TocCount = styled.span`
  font-size: ${font.size.xs};
  font-weight: ${font.weight.semibold};
  color: ${color.textMuted};
  ${font.numeric};
`;

export const TocList = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 2px;

  ${media.down('layout')} {
    display: flex;
    flex-wrap: nowrap;
    gap: ${space[2]};
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-padding-inline: ${SHELL_GUTTER};
    padding: 0 ${SHELL_GUTTER};
    ${hiddenScrollbar}
    /* 스크롤바를 감춘 대신 오른쪽 끝을 흐려 "옆으로 더 있다"를 말한다. */
    ${scrollFadeRight}

    & > li {
      flex: 0 0 auto;
    }
  }
`;

/** 부록 항목 앞의 구분선 — 본문 장과 부록이 한 목록 안에서 갈린다(글자 크기가 아니라 선으로). */
export const TocDivider = styled.li`
  height: 1px;
  margin: ${space[2]} 0;
  background: ${color.border};

  ${media.down('layout')} {
    display: none;
  }
`;

/**
 * 목차 항목.
 *
 * 데스크톱은 **번호 + 라벨 2열** 행이고, 활성 항목만 티커 틴트 면을 입는다. 모바일은 같은 요소가
 * pill 탭이 된다. 🔴 활성 표시는 면 + 굵기 + `aria-current` 셋이 함께 말한다(색 단독 채널 금지).
 */
export const TocButton = styled.button<{ $active: boolean }>`
  width: 100%;
  min-height: ${CONTROL_HEIGHT.md};
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  align-items: center;
  gap: ${space[2]};
  text-align: left;
  border: none;
  cursor: pointer;
  padding: ${space[1]} ${space[2]};
  border-radius: ${radius.md};
  background: ${({ $active }) => ($active ? 'var(--tk-active-bg)' : 'transparent')};
  color: ${({ $active }) => ($active ? 'var(--tk-text)' : color.textSecondary)};
  font-size: ${font.size.sm};
  font-weight: ${({ $active }) => ($active ? font.weight.bold : font.weight.medium)};
  line-height: ${font.leading.snug};
  transition: background ${motion.fast} ${motion.ease}, color ${motion.fast} ${motion.ease};

  &:hover {
    background: ${({ $active }) => ($active ? 'var(--tk-active-bg)' : color.surfaceHover)};
    color: ${({ $active }) => ($active ? 'var(--tk-text)' : color.text)};
  }

  ${media.down('layout')} {
    /* pill 탭 — 내용 폭으로 줄어 한 줄에 선다. 높이 40px + 바 위아래 여백 8px = 터치 영역 48px. */
    width: auto;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    padding: 0 ${space[4]};
    font-size: ${font.size.sm};
    border-radius: ${radius.pill};
    background: ${({ $active }) => ($active ? 'var(--tk-active-bg)' : color.surface)};
  }
`;

/** 장 번호. 등폭 숫자라 세로로 줄이 선다 — 번호가 곧 문서의 뼈대다. */
export const TocIndex = styled.span<{ $active: boolean }>`
  font-size: ${font.size.xs};
  font-weight: ${font.weight.bold};
  color: ${({ $active }) => ($active ? 'var(--tk-text)' : color.textMuted)};
  ${font.numeric};
`;

/** 부록 항목의 표식 — 번호 자리에 서는 점(장이 아니라는 뜻을 모양으로 말한다). */
export const TocDot = styled.span<{ $active: boolean }>`
  justify-self: center;
  width: 5px;
  height: 5px;
  border-radius: ${radius.pill};
  background: ${({ $active }) => ($active ? 'var(--tk-solid)' : color.borderStrong)};

  ${media.down('layout')} {
    width: 4px;
    height: 4px;
  }
`;

export const TocLabel = styled.span`
  min-width: 0;
  overflow-wrap: anywhere;
`;

/**
 * 레일 바닥의 상시 CTA — 긴 문서 어디에서도 다음 행동이 한 화면 안에 있다.
 * 🔴 데스크톱 전용이다. 좁은 폭에서는 하단 고정 요약 바(StickySummaryBar)가 같은 일을 한다.
 */
export const TocCta = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: ${CONTROL_HEIGHT.lg};
  padding: 0 ${space[3]};
  border-radius: ${radius.md};
  background: ${color.brand};
  color: ${color.onBrand};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  text-decoration: none;
  transition: background ${motion.fast} ${motion.ease};

  &:hover {
    background: ${color.brandHover};
  }

  ${media.down('layout')} {
    display: none;
  }
`;
