import styled from '@emotion/styled';
import { CARD_RADIUS, cardElevation, color, font, media, radius, space } from '@/shared/styles';
import { CARD_RIBBON } from './tokens';

/* -------------------------------------------------------------------------- */
/* 매스트헤드 — 카드가 아니라 편집면                                             */
/* -------------------------------------------------------------------------- */

/**
 * 지면 머리 — **카드가 아니다.**
 *
 * 종전에는 둥근 상자(테두리 + 반경 20px) 안에 제목·리드·칩·CTA 가 전부 들어 있었다. 그 상자는
 * 아래 카드 30장과 같은 형태 언어라, 화면 맨 위가 "가장 큰 카드"로 읽히고 제목이 카드 제목이 됐다.
 * 여기서는 상자를 걷는다(PageHero 규약: 제목 · 한 줄 설명만). 2026-12-14 개편에서 하단 헤어라인도 걷었다 —
 * 머리의 끝은 이제 선이 아니라 그 아래 핵심 숫자 카드 넷(`LibrarySpec`)이 말한다.
 */
export const Masthead = styled.header`
  position: relative;
  display: grid;
  gap: ${space[4]};
  padding: clamp(20px, 3vw, 40px) 0 0;

  /* 마스코트가 설 자리(오른쪽). 좁은 폭에서는 그림을 그리지 않으므로 여백도 돌려준다. */
  ${media.up('tablet')} {
    padding-right: clamp(180px, 22vw, 300px);
  }
`;

/**
 * 라이브러리의 마스코트 — **상자를 열어 종목을 꺼내는 하마**(2026-08-05 사용자 지시).
 *
 * 이 화면은 "정리해 둔 것을 꺼내 보는 곳"이라 그림도 상자다. 매스트헤드는 카드가 아니라 편집면이고
 * overflow 를 자르지 않으므로, 여기서는 히어로(PageHero)와 달리 크기 상한이 필요 없다.
 *
 * 🔴 **장식이다**(`alt=""`) — 제목이 이미 이 화면의 이름을 말한다.
 * ⚠ 오른쪽 아래 기준. 스펙 줄(수록 종목·카테고리…)과 같은 바닥선에 서야 머리 전체가 한 덩어리로 읽힌다.
 * ⚠ 820px 아래에서는 그리지 않는다 — 그 폭에서는 제목·리드가 전폭을 써야 한다.
 */
export const MastheadMascot = styled.img`
  position: absolute;
  right: 0;
  bottom: clamp(16px, 2vw, 28px);
  width: clamp(150px, 19vw, 260px);
  height: auto;
  pointer-events: none;
  user-select: none;

  ${media.down('tablet')} {
    display: none;
  }

  /* ⚠ 얇은 막대(6px)라 반경을 주지 않는다(radiusShape 가드 §②). 면이 아니라 이 앱의 시그니처 선이다. */
  &::before {
    content: '';
    position: absolute;
    inset: 0 0 auto 0;
    height: ${CARD_RIBBON};
    border-radius: ${radius.pill};
    background: ${color.gradientAurora};
  }
`;

/**
 * 지면 제목.
 *
 * 🔴 종전 clamp 상한은 `5xl`(30.7px 실측)이었다 — 카드 심볼(2xl~3xl)과 겨우 한 단 차이라
 * 화면에 위계가 없었다. 상한을 한 단 더 올려 **제목 → 섹션 제목 → 카드 심볼**이 눈에 순서로 잡히게
 * 한다. 굵기로는 위계를 만들 수 없다(display 서체가 Bold 한 벌이라 600/700/800 이 같게 렌더된다).
 */
export const MastheadTitle = styled.h1`
  margin: 0;
  max-width: 20ch;
  font-size: clamp(${font.size['3xl']}, 3.4vw, ${font.size['5xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.04em;
  line-height: ${font.leading.tight};
  color: ${color.text};
  word-break: keep-all;
`;

export const MastheadLede = styled.p`
  margin: 0;
  max-width: 54ch;
  font-size: ${font.size.base};
  color: ${color.textSecondary};
  line-height: ${font.leading.snug};
  word-break: keep-all;
`;

/**
 * 라이브러리 핵심 숫자 — **KPI 카드 넷**(2026-12-14 개편).
 *
 * 종전에는 상세 페이지의 참고 지표와 같은 문법(라벨 위 · 값 아래 · 칸 사이 헤어라인)의 맨 글줄이었다.
 * 개편 원칙 "카드가 위계다"(docs/redesign/BRIEF.md §1-5)에 따라 흰 카드 넷으로 세운다 — 색 포인트는
 * 숫자가 아니라 카드 머리의 아이콘 타일이 진다(숫자에 액센트 금지).
 * ⚠ 마크업은 여전히 dl/dt/dd 다 — 라벨과 값의 짝을 보조기술이 그대로 읽는다.
 */
export const LibrarySpec = styled.dl`
  margin: ${space[2]} 0 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${space[3]};

  ${media.down('layout')} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${space[2]};
  }
`;

export const LibrarySpecItem = styled.div`
  display: grid;
  align-content: start;
  gap: ${space[2]};
  min-width: 0;
  padding: ${space[4]};
  border-radius: ${CARD_RADIUS};
  ${cardElevation('base')}

  ${media.down('mobileWide')} {
    padding: ${space[3]};
  }
`;

/** 라벨 줄 — [아이콘 타일(장식)] 라벨. 타일이 dt 안에 있어 dl 의 내용 모델(dt·dd 만)을 지킨다. */
export const LibrarySpecLabel = styled.dt`
  margin: 0;
  display: flex;
  align-items: center;
  gap: ${space[2]};
  min-width: 0;
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.textSecondary};
  white-space: nowrap;
`;

/**
 * 스펙 값.
 *
 * 🔴 색은 **중립 고정**이다. 손익색(dataPositive/Negative)도 액센트도 여기 오지 않는다 —
 * 배당률 범위는 포지션이 아니라 사실이고, 색은 카드의 아이콘 타일이 이미 충분히 말한다.
 */
export const LibrarySpecValue = styled.dd`
  margin: 0;
  font-size: clamp(${font.size.lg}, 1.8vw, ${font.size['2xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.02em;
  color: ${color.text};
  ${font.numeric};
  overflow-wrap: anywhere;
`;
