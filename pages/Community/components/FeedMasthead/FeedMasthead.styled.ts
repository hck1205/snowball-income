import styled from '@emotion/styled';
import { CONTROL_HEIGHT, bottomNavHeight, color, font, media, motion, radius, shadow, space, zIndex } from '@/shared/styles';

/**
 * 커뮤니티 목록 세 화면(갤러리·게시판·파이어족들)의 **머리**.
 *
 * 2026-12-14 개편: 반전 네이비 면(brandPanel) + 금색 소제목을 걷었다. 새 시각 언어(BRIEF §2·§3)는
 * 히어로를 상자에 담지 않는다 — 캔버스 위에 아이콘 타일 · 제목 · 한 줄 설명 · 행동만 선다.
 * 금색은 BRIEF 5장의 노랑·골드 금지에 걸리므로 되살리지 마라.
 *
 * ⚠ header 가 아니라 section 이다. header 는 접근성 트리에서 banner 랜드마크로 잡혀
 *   앱 헤더와 이 머리가 같은 랜드마크로 두 개가 된다.
 */
export const MastheadRoot = styled.section`
  display: grid;
  gap: ${space[2]};
  margin-bottom: clamp(${space[5]}, 2.4vw, ${space[8]});
`;

/** [타일] [소제목·제목] ...... [글쓰기] 한 줄. 좁은 폭에서는 글쓰기 버튼이 흐름을 떠나 FAB 가 된다. */
export const MastheadHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  min-width: 0;

  ${media.up('headerStack')} {
    gap: ${space[4]};
  }
`;

export const MastheadBody = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

/** 소제목 — 축 이름("커뮤니티"). 브랜드 글자색 14px, 제목 위의 가장 가벼운 줄. */
export const MastheadEyebrow = styled.p`
  margin: 0 0 2px;
  color: ${color.brandText};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  line-height: ${font.leading.snug};
`;

/** 화면 이름 — 페이지 제목 28px(모바일 24px), 본문 서체 800(BRIEF §2 위계는 크기로). */
export const MastheadTitle = styled.h1`
  margin: 0;
  color: ${color.text};
  font-size: ${font.size['3xl']};
  font-weight: ${font.weight.extrabold};
  line-height: ${font.leading.tight};
  letter-spacing: -0.02em;
  word-break: keep-all;

  ${media.up('headerStack')} {
    font-size: ${font.size['4xl']};
  }
`;

export const MastheadLead = styled.p`
  margin: 0;
  max-width: 60ch;
  color: ${color.textSecondary};
  font-size: ${font.size.base};
  line-height: ${font.leading.relaxed};
  word-break: keep-all;
`;

/**
 * 주 행동(글쓰기).
 *
 * - 1024px 이상: 제목 줄 오른쪽 끝의 브랜드 채움 버튼(48px).
 * - 1023px 이하: **같은 요소가** 화면 오른쪽 아래, 탭바 위에 뜨는 글쓰기 FAB 가 된다(BRIEF §4 커뮤니티).
 *   목록을 내려 읽다가도 엄지 자리에서 바로 쓸 수 있다. bottom 에 bottomNavHeight 를 더하는 것은
 *   SHELL.md 1번 규칙이다(안 더하면 탭바 밑에 깔린다). 층위는 탭바(30)보다 낮은 stickyAction 이다.
 *   라벨 글자는 FAB 에서도 남긴다 — 연필 그림만으로는 무엇을 하는 버튼인지 말하지 못한다.
 */
export const MastheadAction = styled.button`
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${space[2]};
  height: ${CONTROL_HEIGHT.lg};
  padding: 0 ${space[5]};
  border: 0;
  border-radius: ${radius.pill};
  background: ${color.brand};
  color: ${color.onBrand};
  font-family: inherit;
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
  transition:
    background-color ${motion.fast} ${motion.ease},
    transform ${motion.fast} ${motion.ease};

  &:hover {
    background: ${color.brandHover};
  }

  &:active {
    transform: translateY(1px);
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 3px;
  }

  svg {
    flex: 0 0 auto;
  }

  ${media.down('headerStack')} {
    position: fixed;
    right: ${space[4]};
    bottom: calc(${bottomNavHeight} + ${space[4]});
    z-index: ${zIndex.stickyAction};
    height: 56px;
    padding: 0 ${space[5]};
    box-shadow: ${shadow.e3};
  }
`;
