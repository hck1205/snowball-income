import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CARD_RADIUS, cardElevation, color, font, media, motion, shadow, space } from '@/shared/styles';

/* --------------------------------------------------------------------------
 * 첫 화면(/)의 레이아웃 (2026-12-14 개편 — docs/redesign/BRIEF.md §4).
 *
 * 폭은 셸(main)이 1200px 로 가둔다. 넓은 화면에서는 여백이 아니라 **내용이 자란다** —
 * 히어로가 2단(질문 · 바로 계산)이 되고 제목·카드 패딩·격자 열 수가 함께 커진다.
 *
 * ## 곁길 카드도 카드다 (2026-08-27 사용자 지시)
 * 이어서 계산하기 · 성향 테스트 · 둘러보기를 글줄로 두었다가 "하나도 안 읽힌다"는 지적을 받았다.
 * 지금은 셋 다 흰 카드(테두리 없음) + 아이콘 타일 + 상황 줄 + 행동 줄 + 화살표의 같은 골격이다.
 * 🔴 이어서 계산하기만 브랜드 틴트 면이다 — 돌아온 사람에게 가장 할 일이라 히어로 바로 아래에서 가장 눈에 띄어야 한다.
 * 🔴 채움(solid) 면은 히어로의 "시뮬레이터에서 자세히 보기" 하나뿐이다 — 곁길이 채움을 가져가면 주 행동이 흐려진다.
 * -------------------------------------------------------------------------- */

export const HomeStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space[8]};
  padding-bottom: ${space[7]};

  ${media.up('headerStack')} {
    gap: ${space[12]};
  }
`;

/* ── 히어로 ─────────────────────────────────────────────────────────────── */

/**
 * 좁은 폭: 질문 → 바로 계산(1단). 1024 이상: 왼쪽 질문·하마 · 오른쪽 계산 카드(2단).
 * ⚠ 계산 카드 열에 상한(560px)을 둔다 — 칩 세 칸이 200px 넘게 늘어나면 고르는 칸이 아니라 띠로 보인다.
 */
export const HeroSection = styled.section`
  display: grid;
  gap: ${space[5]};

  ${media.up('headerStack')} {
    grid-template-columns: minmax(0, 1fr) minmax(0, 560px);
    align-items: center;
    gap: ${space[10]};
  }

  /* 포커스 링을 만들지 않는다 — 전역 규칙이 tabindex -1 을 대상에서 제외한다. */
  &:focus {
    outline: none;
  }
`;

export const HeroIntro = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space[2]};
  min-width: 0;

  ${media.up('headerStack')} {
    gap: ${space[4]};
  }
`;

/** 화면의 질문. 페이지 제목 크기(모바일 24 · 태블릿 28)이고 넓은 화면에서 한 단 더 자란다. */
export const HeroTitle = styled.h1`
  margin: 0;
  font-size: ${font.size['3xl']};
  font-weight: ${font.weight.extrabold};
  line-height: ${font.leading.tight};
  letter-spacing: -0.02em;
  color: ${color.text};
  word-break: keep-all;

  ${media.up('tabletSm')} {
    font-size: ${font.size['4xl']};
  }

  ${media.up('headerStack')} {
    font-size: ${font.size['5xl']};
  }
`;

export const HeroLede = styled.p`
  margin: 0;
  font-size: ${font.size.base};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
  word-break: keep-all;

  ${media.up('headerStack')} {
    max-width: 30em;
    font-size: ${font.size.lg};
  }
`;

/** 하마 장식 — 넓은 화면에서만 선다. 좁은 폭에서는 헤더 로고가 이미 하마라 두 번 세우지 않는다. */
export const HeroMascot = styled.div`
  display: none;

  ${media.up('headerStack')} {
    display: block;
    margin-top: ${space[6]};
  }
`;

/* ── 곁길 카드(이어서 · 성향 테스트 · 둘러보기) ─────────────────────────── */

const extraCard = `
  ${cardElevation('base')};
  display: flex;
  align-items: center;
  gap: ${space[3]};
  width: 100%;
  padding: ${space[4]};
  border-radius: ${CARD_RADIUS};
  color: ${color.text};
  text-align: left;
  text-decoration: none;
  transition: transform ${motion.base} ${motion.ease}, box-shadow ${motion.base} ${motion.ease};

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${shadow.e2};
  }

  &:hover [data-extra-chevron] {
    transform: translateX(3px);
  }

  &:active {
    transform: translateY(0);
  }

  ${media.up('headerStack')} {
    padding: ${space[5]} ${space[6]};
    gap: ${space[4]};
  }
`;

/** 재방문 — 히어로 바로 아래, 이 화면에서 두 번째로 눈에 띄는 자리(브랜드 틴트 면). */
export const ResumeCard = styled.button`
  ${extraCard};
  /* 카드 규약의 흰 면 위에 브랜드 알파 틴트를 한 겹 — 캔버스 위에서도 또렷하다(FOUNDATION 4장). */
  background: color-mix(in srgb, ${color.brand} 10%, ${color.surface});
  font: inherit;
  cursor: pointer;

  [data-extra-action] {
    color: ${color.brandText};
  }
`;

/** 목표 여섯 묶음 — 섹션 머리 + 카드. */
export const GoalsSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space[4]};
  min-width: 0;
`;

/** 처음이라면 — 성향 테스트 · 둘러보기. 좁은 폭 1열, 640 이상 반반. */
export const StarterRow = styled.div`
  display: grid;
  gap: ${space[3]};

  ${media.up('mobileWide')} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  ${media.up('headerStack')} {
    gap: ${space[4]};
  }
`;

export const StarterCard = styled(Link)`
  ${extraCard};
`;

export const ExtraBody = styled.span`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
`;

/** 윗줄 — 상황("아직 잘 모르겠다면"·"전에 계산하던 내용이 남아 있습니다"). */
export const ExtraLead = styled.span`
  font-size: ${font.size.sm};
  color: ${color.textMuted};
  word-break: keep-all;
`;

/** 아랫줄 — 행동. 카드에서 유일하게 진한 글자다. */
export const ExtraAction = styled.span`
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  word-break: keep-all;

  ${media.up('headerStack')} {
    font-size: ${font.size.lg};
  }
`;

/** 오른쪽 꼬리 화살표. 카드가 **누를 수 있는 것**임을 형태로 말한다. */
export const ExtraChevron = styled.span`
  display: inline-flex;
  flex: 0 0 auto;
  margin-left: auto;
  color: ${color.textMuted};
  transition: transform ${motion.base} ${motion.ease};
`;

/** 면책. 화면 맨 아래, 가장 약한 무게. 🔴 지우지 마라(전 표면 공통 규율). */
export const HomeDisclaimer = styled.p`
  margin: 0;
  font-size: ${font.size.xs};
  line-height: ${font.leading.normal};
  color: ${color.textMuted};
  text-align: center;
  word-break: keep-all;

  ${media.up('mobileWide')} {
    max-width: 60ch;
    margin: 0 auto;
  }
`;
