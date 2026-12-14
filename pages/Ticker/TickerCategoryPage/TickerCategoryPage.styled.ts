import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import {
  CARD_RADIUS,
  CONTROL_HEIGHT,
  cardElevation,
  color,
  font,
  media,
  motion,
  pickLift,
  radius,
  space
} from '@/shared/styles';

/**
 * `/ticker/category/:id` 의 지면.
 *
 * 이 화면의 일은 하나다 — **묶음 안에서 종목 하나를 고르게 하는 것**. 허브(`/ticker/all`)처럼 필터·정렬을
 * 두지 않는다: 한 묶음은 길어야 수십 종이라 훑어보는 편이 빠르고, 조작면이 늘면 "여기가 허브인가
 * 목록인가"가 흐려진다.
 *
 * 2026-12-14 개편(docs/redesign/BRIEF.md): 틴트 캔버스 위 **테두리 없는 흰 카드**가 위계를 만든다.
 *  · 머리 — 아이콘 타일(56px) + 제목 + 한 줄 설명. 상자는 두르지 않는다(PageHero 규약).
 *  · 주의 — 경고 타일이 붙은 카드. 장점보다 먼저 오는 자리라 목록보다 위다.
 *  · 목록 — 종목 하나 = 고르는 카드 한 장(`pick` 면, 카드 전체가 눌린다).
 *  · CTA — 48px 주 행동 버튼을 품은 카드.
 * 값은 전부 토큰이다(색 hex 금지).
 */
export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: clamp(28px, 4vw, 44px);
`;

/** 깊은 지면의 경로(BRIEF §3 PageHero). 허브로 돌아가는 링크가 첫 줄에 선다. */
export const Breadcrumb = styled.nav`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: ${space[1]};
  margin-bottom: calc(-1 * ${space[4]});
  font-size: ${font.size.sm};
  color: ${color.textSecondary};

  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: ${color.textSecondary};
    text-decoration: none;

    &:hover,
    &:focus-visible {
      color: ${color.text};
      text-decoration: underline;
    }
  }

  span[aria-current] {
    color: ${color.text};
    font-weight: ${font.weight.semibold};
  }
`;

export const Header = styled.header`
  display: flex;
  flex-direction: column;
  gap: ${space[3]};
`;

export const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[4]};

  ${media.down('mobileWide')} {
    align-items: flex-start;
    gap: ${space[3]};
  }
`;

/** 페이지 제목 — 28px(모바일 24px). 본문 서체 800, 디스플레이 서체를 쓰지 않는다(FOUNDATION §1). */
export const Title = styled.h1`
  margin: 0;
  font-size: clamp(${font.size['3xl']}, 3vw, ${font.size['4xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.02em;
  line-height: ${font.leading.tight};
  color: ${color.text};
  word-break: keep-all;
`;

export const Lede = styled.p`
  margin: 0;
  max-width: 72ch;
  font-size: ${font.size.base};
  line-height: ${font.leading.relaxed};
  color: ${color.textSecondary};
  word-break: keep-all;
`;

/**
 * 🔴 장점보다 먼저 오는 자리. 경고 타일 + 문장을 담은 카드다.
 * 색(경고 타일)은 장식이고, 뜻은 문장이 진다 — 색 단독 채널이 아니다.
 */
export const Caution = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${space[3]};
  margin-top: ${space[2]};
  padding: ${space[4]};
  border-radius: ${CARD_RADIUS};
  ${cardElevation('base')}
`;

export const CautionText = styled.p`
  margin: 0;
  align-self: center;
  font-size: ${font.size.base};
  line-height: ${font.leading.relaxed};
  color: ${color.text};
  word-break: keep-all;

  strong {
    font-weight: ${font.weight.bold};
  }
`;

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space[4]};
`;

/** 종목 카드 격자 — 넓으면 2열, 좁으면 1열. */
export const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr));
  gap: ${space[3]};
`;

/**
 * 종목 한 장 — 고르는 카드(`pick`).
 *
 * 링크는 심볼 + 제목만 감싼다(접근 가능한 이름을 짧게 지키려고). 카드 전체가 눌리게 하는 것은 링크의
 * `::after` 가 카드를 덮는 **스트레치 링크** 처방이다 — 한 줄 소개는 링크 밖이지만 그 위를 눌러도 간다.
 */
export const Item = styled.li`
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-content: start;
  column-gap: ${space[3]};
  row-gap: ${space[2]};
  min-width: 0;
  padding: ${space[4]} ${space[4]} ${space[4]} ${space[5]};
  border-radius: ${CARD_RADIUS};
  ${cardElevation('pick')}
  transition: transform ${motion.fast} ${motion.ease}, box-shadow ${motion.fast} ${motion.ease},
    border-color ${motion.fast} ${motion.ease};

  &:hover,
  &:focus-within {
    ${pickLift}
  }

  ${media.down('mobileWide')} {
    padding: ${space[4]};
  }
`;

export const ItemLink = styled(Link)`
  grid-column: 1;
  display: flex;
  flex-direction: column;
  gap: ${space[1]};
  min-width: 0;
  text-decoration: none;
  color: inherit;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible::after {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }
`;

/** 티커 심볼 — 영문·숫자라 자간을 조금 벌린다. 글자색은 정체성 색(심볼은 금액이 아니다). */
export const Ticker = styled.span`
  font-size: ${font.size.lg};
  font-weight: ${font.weight.extrabold};
  letter-spacing: 0.01em;
  color: ${color.identityText};
  ${font.numeric};
`;

export const ItemTitle = styled.span`
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.normal};
  color: ${color.text};
  word-break: keep-all;
`;

export const Tagline = styled.p`
  grid-column: 1;
  margin: 0;
  font-size: ${font.size.sm};
  line-height: ${font.leading.relaxed};
  color: ${color.textSecondary};
  word-break: keep-all;
`;

/** 카드 오른쪽 위 화살표 — 눌러서 들어간다는 신호(장식). */
export const ItemArrow = styled.span`
  grid-column: 2;
  grid-row: 1;
  display: inline-grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: ${radius.pill};
  background: ${color.surfaceMuted};
  color: ${color.textSecondary};
`;

/** CTA 카드 — [타일] 설명 [주 행동 버튼]. 좁으면 세로로 쌓이고 버튼이 전폭이 된다. */
export const Cta = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: ${space[4]};
  padding: ${space[5]};
  border-radius: ${CARD_RADIUS};
  ${cardElevation('raised')}

  ${media.down('tabletSm')} {
    grid-template-columns: auto minmax(0, 1fr);

    > a {
      grid-column: 1 / -1;
    }
  }
`;

export const CtaText = styled.p`
  margin: 0;
  font-size: ${font.size.base};
  line-height: ${font.leading.relaxed};
  color: ${color.text};
  word-break: keep-all;
`;

export const CtaLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${space[2]};
  min-height: ${CONTROL_HEIGHT.lg};
  padding: 0 ${space[5]};
  border-radius: ${radius.md};
  background: ${color.brand};
  color: ${color.onBrand};
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  text-decoration: none;
  white-space: nowrap;
  transition: background ${motion.fast} ${motion.ease};

  &:hover {
    background: ${color.brandHover};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }
`;

/** 다른 묶음 — 글리프 + 이름의 pill 칩(높이 44px). */
export const SiblingList = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: ${space[2]};

  a {
    display: inline-flex;
    align-items: center;
    gap: ${space[2]};
    min-height: 44px;
    padding: 0 ${space[4]};
    border-radius: ${radius.pill};
    ${cardElevation('base')}
    font-size: ${font.size.sm};
    font-weight: ${font.weight.semibold};
    color: ${color.text};
    text-decoration: none;
    transition: border-color ${motion.fast} ${motion.ease}, color ${motion.fast} ${motion.ease};

    svg {
      flex: none;
      color: ${color.textSecondary};
    }

    &:hover,
    &:focus-visible {
      border-color: ${color.brand};
    }
  }
`;
