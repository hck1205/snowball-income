import styled from '@emotion/styled';
import type { PostCategory } from '@/shared/lib/supabase';
import { color, font, hiddenScrollbar, hitAreaWithin, media, motion, pressTransition, pressable, radius, space } from '@/shared/styles';
import { CATEGORY_TONE } from '../CategoryTone';

/**
 * 게시판 글 분류 필터 줄.
 *
 * ## 이 자리에 있던 것 (2026-08-04 교체)
 * 예전에는 읽기 전용 범례("글 종류: 자유 질문&고민 …")였다. 사용자 지시로 분류는 **누르는 것**이 됐고
 * 라벨 낱말('글 종류')은 없앴다(칩이 스스로 무엇인지 말한다).
 *
 * ## 2026-12-14 개편
 * - 칩은 테두리 없는 pill 이다. 꺼짐 = 흰 면(틴트 캔버스 위에서 면 차이로 읽힌다), 켜짐 = 브랜드 채움.
 * - 좁은 폭(모바일 넓은 폭 이하)에서는 **한 줄 가로 스크롤**이다. 일곱 칩이 두 줄로 접히면
 *   목록 시작선이 한 줄만큼 내려가고, 두 번째 줄의 칩은 첫 줄과 다른 무리로 읽힌다.
 * - 하단 헤어라인은 걷었다 — 목록 행이 각자 카드라 줄로 가를 것이 없다.
 */
export const FilterScroller = styled.div`
  margin: 0 0 clamp(${space[4]}, 2vw, ${space[6]});

  ${media.down('mobileWide')} {
    /* 본문 좌우 패딩만큼 밖으로 꺼내 화면 끝까지 스크롤되게 한다(첫 칩은 본문 시작선에 맞춘다). */
    margin-inline: calc(-1 * clamp(${space[3]}, 4vw, ${space[5]}));
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    /* 칩 줄은 스크롤바를 일부러 감춘다 — 손가락으로 미는 자리이고 잘린 칩이 넘김을 알린다. 공용 믹스인이 유일한 출처다. */
    ${hiddenScrollbar}
  }
`;

export const FilterRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: ${space[2]};

  ${media.down('mobileWide')} {
    flex-wrap: nowrap;
    width: max-content;
    /* 위아래 여유는 히트 영역(44px) 의사 요소가 스크롤 상자에 잘리지 않게 하는 값이다. */
    padding: ${space[1]} clamp(${space[3]}, 4vw, ${space[5]});
  }
`;

/**
 * 분류 칩 — `components/common` 의 `Chip` 을 쓰지 않는 이유(재사용을 먼저 검토했다):
 *  ① `Chip` 은 `aria-pressed` 를 내보내지 않는다. 다중 토글에서 그 속성이 없으면 켜짐/꺼짐이
 *     색으로만 말해진다 — 색 단독 채널 금지.
 *  ② 목록 상단의 주요 조작 장치라 손가락 크기(40px + 히트 영역 44px)가 필요하다.
 * `hitAreaWithin(space[2])` 는 형제 간격 8px 을 넘지 않아 옆 칩과 겹치지 않는다.
 */
export const FilterChip = styled.button<{ $selected: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${space[2]};
  flex: 0 0 auto;
  min-height: 40px;
  padding: 0 ${space[4]};
  border: 0;
  border-radius: ${radius.pill};
  background: ${({ $selected }) => ($selected ? color.brand : color.surface)};
  color: ${({ $selected }) => ($selected ? color.onBrand : color.textSecondary)};
  box-shadow: ${({ $selected }) => ($selected ? 'none' : color.cardShadow)};
  font-family: inherit;
  font-size: ${font.size.sm};
  font-weight: ${({ $selected }) => ($selected ? font.weight.bold : font.weight.semibold)};
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
  transition:
    background-color ${motion.fast} ${motion.ease},
    color ${motion.fast} ${motion.ease},
    ${pressTransition};

  ${pressable}
  ${hitAreaWithin(space[2])}

  &:hover {
    background: ${({ $selected }) => ($selected ? color.brandHover : color.surfaceHover)};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }
`;

/** 분류 색 점(8px). 켜진 칩(브랜드 채움) 위에서는 글자색과 같은 흰 점으로 바뀐다 — 채움 위 색 점은 묻힌다. */
export const FilterDot = styled.span<{ $category: PostCategory }>`
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  border-radius: ${radius.pill};
  background: ${({ $category }) => CATEGORY_TONE[$category].ink};

  button[aria-pressed='true'] > & {
    background: currentColor;
  }
`;
