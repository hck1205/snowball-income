import styled from '@emotion/styled';
import { TOUCH_TARGET, bottomNavHeight, color, motion, pressable, pressTransition, radius, shadow, space, zIndex } from '@/shared/styles';

/**
 * 화면 오른쪽 아래에 뜨는 원형 버튼.
 *
 * ## 자리
 * 오른쪽 아래다. 두 소비처(커뮤니티 상세 · 랜딩) 모두 이 화면에서 `position: fixed` 인 것은
 * 스킵 링크(왼쪽 위, 포커스 전에는 화면 밖)와 복사 폴백 토스트(`ShareToast` — 위쪽 가운데)뿐이라
 * 아래 구석은 비어 있다(1280·390 실측). 오른쪽을 고른 이유는 스킵 링크가 왼쪽 위에서 내려오고,
 * 이 앱의 주요 액션(공유·좋아요·댓글 등록·랜딩 CTA)이 전부 카드 안 흐름에 있어 겹칠 대상이 없기 때문이다.
 *
 * 🔴 `bottom` 에 **하단 탭바 높이(`bottomNavHeight`)를 더한다**(2026-12-14, docs/redesign/SHELL.md 규약 1).
 * 1023px 이하에서는 탭바(56px + safe-area)가 화면 아래를 차지한다 — 더하지 않으면 390px 실측에서
 * 버튼이 탭바 밑에 깔려 8px 만 보였다. 그 변수는 **safe-area 를 이미 포함**하므로 예전 식의
 * `env(safe-area-inset-bottom)` 항은 뺐다(두 번 더하면 홈바 위로 붕 뜬다). 탭바가 없는 폭에서는 0px 이다.
 *
 * ## 층위
 * `stickyAction`(10) — 본문 카드(자체 층위 없음) 위에 서고, 헤더(30)·드로어(55/60)·모달보다 낮다.
 * 공유 창이 열리면 그 아래로 깔린다.
 *
 * ## 크기
 * 44x44 를 **실제 크기로** 가진다 — 그래서 `hitArea()` 의사요소가 필요 없다. (그 의사요소는
 * `scrollWidth` 에 잡혀 오버플로 감사에 거짓 양성을 만든다: pitfalls 2026-07-29.)
 */
export const FloatingButton = styled.button`
  position: fixed;
  right: clamp(${space[4]}, 4vw, ${space[6]});
  /* 지면이 하단 고정 바를 세우면 그 높이(--sb-page-bottom-bar-height, 시뮬레이터 요약 바가 발행)만큼 더 올라간다. */
  bottom: calc(${bottomNavHeight} + var(--sb-page-bottom-bar-height, 0px) + clamp(${space[4]}, 4vw, ${space[6]}));
  z-index: ${zIndex.stickyAction};

  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${TOUCH_TARGET};
  height: ${TOUCH_TARGET};
  border-radius: ${radius.pill};
  border: 1px solid ${color.border};
  background: ${color.surfaceRaised};
  color: ${color.textSecondary};
  box-shadow: ${shadow.e2};
  cursor: pointer;
  touch-action: manipulation;

  ${pressable}
  /*
   * 'pressable' 은 'transition' 을 선언하지 않는다 — 단축 속성이라 얹는 순서에 따라 소비처의
   * 전환을 통째로 덮어 버렸고(2026-07-31 에 그렇게 네 곳이 죽어 있었다) 그래서 전환 목록의
   * 소유권을 컴포넌트로 옮겼다. 누름 애니메이션은 여기 '${pressTransition}' 이 책임진다 —
   * 빼면 누름이 애니메이션 없이 즉시 튄다. 상세는 'shared/styles/pressable.ts'.
   */
  transition: color ${motion.fast} ${motion.ease}, border-color ${motion.fast} ${motion.ease},
    box-shadow ${motion.fast} ${motion.ease}, ${pressTransition};

  &:hover {
    border-color: ${color.brand};
    color: ${color.brand};
    box-shadow: ${shadow.e3};
  }

  svg {
    flex: 0 0 auto;
  }
`;
