import styled from '@emotion/styled';
import { color, font, media, motion, radius, shadow, space, subtleScrollbar, zIndex } from '@/shared/styles';
import type { OverlayPhase } from '@/shared/hooks';

/**
 * 모달의 시각 언어 — 앱의 모든 모달(도움말/티커/프리셋 확인)이 이걸 공유한다.
 *
 * 이 파일이 스타일의 단일 출처다. `pages/Main/Main.shared.styled.ts`가 여기서 다시 내보내기 때문에
 * 기존 호출부(TickerModal, MainRightPanel)는 import 한 줄도 안 바꾸고 새 스킨을 받는다.
 *
 * ## 진입 / 퇴장
 * `$phase` 를 주면 닫힐 때도 모션이 생긴다(`'exit'`). **주지 않으면 지금까지와 똑같이 진입만** 한다 —
 * 모달마다 라이프사이클이 달라 한 번에 옮길 수 없어서 옵트인으로 뒀다. 퇴장을 켜려면 호출부가
 * `useOverlayPresence` 로 닫힌 뒤에도 `MODAL_EXIT_MS` 동안 트리를 붙잡아 줘야 한다.
 *
 * 퇴장은 진입의 60%(200ms → 120ms)이고 이동 거리도 절반(8px → 4px)이다 — 사라지는 것은 이미
 * 관심 밖이라 같은 시간·같은 거리를 쓰면 "안 없어진다"로 느껴진다.
 * `forwards` 로 끝 프레임을 붙잡아 두지 않으면 마지막 프레임에서 원래 불투명도로 튄다.
 */

/** 퇴장 잔류 시간(ms). CSS 의 `motion.exit` 과 **같은 값**이어야 한다 — JS 가 트리를 붙잡는 시간이다. */
export const MODAL_EXIT_MS = 120;

export const ModalBackdrop = styled.div<{ $phase?: OverlayPhase }>`
  position: fixed;
  inset: 0;
  background: ${color.overlay};
  backdrop-filter: blur(3px);
  display: grid;
  place-items: center;
  padding: ${space[4]};
  z-index: ${zIndex.modal};
  contain: paint;

  /*
   * 2026-12-13 개편: 모바일에서는 **아래에서 올라오는 시트**다 — 엄지가 닿는 자리에 행동 버튼이 온다.
   * 패널을 화면 아래에 붙이고 좌우 여백을 없앤다(패널 쪽 규칙은 ModalPanel 의 같은 분기).
   */
  ${media.down('mobileWide')} {
    place-items: end stretch;
    padding: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    animation: sb-modal-fade ${motion.base} ${motion.ease};

    ${({ $phase }) =>
      $phase === 'exit' &&
      `
      animation: sb-modal-fade-out ${motion.exit} ${motion.ease} forwards;
      /* 닫는 순간 클릭이 백드롭에 또 닿으면 이미 닫힌 오버레이가 한 번 더 닫기를 부른다. */
      pointer-events: none;
    `}
  }

  @keyframes sb-modal-fade {
    from {
      opacity: 0;
    }
  }

  @keyframes sb-modal-fade-out {
    to {
      opacity: 0;
    }
  }
`;

/**
 * `$size` — 기본은 `md`(520px). `lg`(720px)는 **칸이 많아 스크롤이 생기는 폼** 전용이다.
 *
 * ⚠ 기본값을 넓히지 않는 이유: 확인 다이얼로그처럼 문장 두 줄짜리 모달이 대부분이고, 그런 것이
 *   넓어지면 읽는 눈이 좌우로 멀리 움직여 오히려 읽기 나빠진다. 넓힘은 **필요한 곳만** 켠다.
 */
export const ModalPanel = styled.section<{ $phase?: OverlayPhase; $size?: 'md' | 'lg' }>`
  width: min(${(props) => (props.$size === 'lg' ? '720px' : '520px')}, 100%);
  max-height: min(88vh, 760px);
  /*
   * 서리유리(§4.7) — 폴백 불투명색을 먼저 깔고, 지원 브라우저에서만 글래스로 승격한다.
   * 다크 글래스 알파는 0.85 미만 금지(0.78에서는 밝은 teal 위 text-secondary 4.41:1로 탈락 실측).
   */
  background: ${color.surfaceGlassFallback};
  border: 0;
  border-radius: ${radius.xl};
  padding: ${space[6]};
  display: grid;
  gap: ${space[4]};
  align-content: start;
  overflow-y: auto;
  scrollbar-gutter: stable;
  ${subtleScrollbar}
  box-shadow: ${shadow.e3};
  color: ${color.text};

  @supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
    background: ${color.surfaceGlass};
    -webkit-backdrop-filter: blur(14px) saturate(1.35);
    backdrop-filter: blur(14px) saturate(1.35);
  }

  @media (prefers-reduced-motion: no-preference) {
    animation: sb-modal-rise ${motion.base} ${motion.ease};

    ${({ $phase }) =>
      $phase === 'exit' &&
      `animation: sb-modal-sink ${motion.exit} ${motion.ease} forwards;`}
  }

  @keyframes sb-modal-rise {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.98);
    }
  }

  /* 모달은 팝오버와 달리 트리거가 아니라 화면 중앙이 기준이다 — transform-origin 을 옮기지 않는다. */
  @keyframes sb-modal-sink {
    to {
      opacity: 0;
      transform: translateY(4px) scale(0.99);
    }
  }

  ${media.down('mobileWide')} {
    width: 100%;
    max-height: 90dvh;
    padding: ${space[3]} ${space[5]} calc(${space[5]} + env(safe-area-inset-bottom, 0px));
    border-radius: ${radius.xl} ${radius.xl} 0 0;

    /* 손잡이 — 이 면이 시트임을 말하는 표시(장식. 끌어서 닫는 동작은 없다). */
    &::before {
      content: '';
      justify-self: center;
      width: 40px;
      height: 4px;
      border-radius: ${radius.pill};
      background: ${color.border};
    }

    @media (prefers-reduced-motion: no-preference) {
      animation: sb-sheet-rise ${motion.base} ${motion.easeDrawer};

      ${({ $phase }) =>
        $phase === 'exit' &&
        `animation: sb-sheet-sink ${motion.exit} ${motion.ease} forwards;`}
    }
  }

  @keyframes sb-sheet-rise {
    from {
      transform: translateY(100%);
    }
  }

  @keyframes sb-sheet-sink {
    to {
      transform: translateY(100%);
    }
  }
`;

export const ModalTitle = styled.h3`
  margin: 0;
  color: ${color.text};
  font-size: ${font.size['2xl']};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.tight};
  letter-spacing: -0.02em;
`;

export const ModalBody = styled.p`
  margin: 0;
  color: ${color.textSecondary};
  font-size: ${font.size.base};
  line-height: ${font.leading.relaxed};
  white-space: pre-line;

  strong {
    color: ${color.text};
    font-weight: ${font.weight.semibold};
  }
`;

export const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${space[2]};
  margin-top: ${space[1]};

  /* 시트에서는 버튼이 폭을 나눠 쓴다 — 엄지로 누르기 쉬운 큰 목표. */
  ${media.down('mobileWide')} {
    > * {
      flex: 1 1 0;
    }
  }
`;
