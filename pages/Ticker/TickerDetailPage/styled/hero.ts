import styled from '@emotion/styled';
import { CARD_RADIUS, cardElevation, color, font, iconOpticalAlign, media, radius, space } from '@/shared/styles';
import { REVEAL_EASE, revealIn } from './motion';

/* -------------------------------------------------------------------------- */
/* 히어로 — 상자 없음: 정체성(왼쪽) + 핵심 수치 격자(오른쪽)                        */
/* -------------------------------------------------------------------------- */

/**
 * 2026-12-13 개편(docs/redesign/BRIEF.md §4 "티커 상세: 맨 위 핵심 수치 격자"):
 * 테두리 상자와 상단 6px 리본을 걷었다. 히어로는 캔버스 위에 바로 서고, 숫자는 흰 카드 격자가 말한다.
 * 티커 색은 사라지지 않았다 — 카테고리 글리프 타일 · 심볼 글자 · 목차 활성 표시가 그 색을 낸다
 * (허브 카드의 심볼 잉크와 같은 변수 이름이라 두 지면이 같은 색으로 이어진다).
 */
export const Hero = styled.section`
  display: grid;
  min-width: 0;
`;

/**
 * 카테고리 줄 — [글리프 타일] 카테고리 · 장 수.
 *
 * 🔴 타일의 면(`--tk-active-bg`)과 잉크(`--tk-text`)는 **같은 hue** 다(`AccentScope`). 대비 최악값이
 * 이 앱에서 가장 얇은 지점이라 `test/ticker/tickerAccentContrast.test.ts` 가 잠근다 — 잉크를 더 옅게 만들지 마라.
 * 글자 라벨이 언제나 옆에 서므로 색이 단독 채널이 되지 않는다.
 */
export const HeroCap = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: ${space[2]} ${space[3]};
  color: var(--tk-text);
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  letter-spacing: -0.01em;
`;

/** 공용 IconTile 과 같은 44px 둥근 사각 — 색만 티커 스코프에서 온다(공용 tone 에는 티커 색이 없다). */
export const HeroCapGlyph = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  border-radius: ${radius.md};
  background: var(--tk-active-bg);
  color: var(--tk-text);

  svg {
    ${iconOpticalAlign('sans', font.size.sm)}
  }
`;

/** 장 수 — 중립 pill. 밀어내기로 오른쪽 끝에 붙는다. */
export const HeroCapMeta = styled.span`
  margin-left: auto;
  padding: ${space[1]} ${space[3]};
  border-radius: ${radius.pill};
  background: ${color.surface};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.semibold};
  color: ${color.textSecondary};
  ${font.numeric};
`;

/**
 * 히어로 본문 — PC 는 2열(정체성 | 핵심 수치), 태블릿 이하는 1열(정체성 → 수치 격자).
 */
export const HeroBody = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(360px, 1fr);
  gap: clamp(20px, 3vw, 40px);
  align-items: center;

  ${media.down('tablet')} {
    grid-template-columns: minmax(0, 1fr);
    gap: ${space[5]};
  }
`;

export const HeroMain = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${space[4]};
  min-width: 0;
`;

/** 페이지의 유일 `<h1>` — 서버 렌더러(renderHero)의 h1 과 대칭(위계 h1→h2→h3 유지). */
export const TickerBadge = styled.h1`
  margin: 0;
  display: grid;
  gap: ${space[2]};
  min-width: 0;
`;

/**
 * 티커 심볼 — 이 페이지에서 **가장 큰 글자**다. `--tk-text` 솔리드(허브 카드 심볼과 같은 잉크).
 * 🔴 그라디언트 글자(background-clip: text)로 되돌리지 않는다 — 허브와 색 연속성이 끊기고,
 * tintscan 이 글자 배경을 면으로 세어 티커 글자 수에 따라 가드가 켜졌다 꺼졌다 한다(2026-08-03 실측).
 */
export const TickerSymbol = styled.span`
  display: block;
  font-size: clamp(36px, 5vw, 52px);
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.04em;
  line-height: 1;
  color: var(--tk-text);
  ${font.numeric};
`;

/** 한글명 · 영문명 — 심볼 아래 한 단 낮은 위계. 긴 영문명이 히어로를 넘기지 않게 줄바꿈을 허용한다. */
export const TickerNames = styled.span`
  display: block;
  font-size: ${font.size.lg};
  font-weight: ${font.weight.semibold};
  line-height: ${font.leading.snug};
  color: ${color.text};
  min-width: 0;
  overflow-wrap: anywhere;
`;

/** 영문명 — 한글명과 같은 줄에 서지만 한 단 더 옅다(같은 무게면 둘 다 안 읽힌다). */
export const TickerEnglishName = styled.span`
  color: ${color.textMuted};
  font-weight: ${font.weight.medium};
`;

export const HeroTagline = styled.p`
  margin: 0;
  font-size: clamp(${font.size.base}, 1.5vw, ${font.size.xl});
  font-weight: ${font.weight.medium};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
  max-width: 40ch;
  /* 제목급 문장은 어절 단위로 꺾는다(VYM 카피가 '고배/당 ETF' 로 갈렸던 실측). */
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

/* -------------------------------------------------------------------------- */
/* 핵심 수치 격자 — data 면                                                      */
/* -------------------------------------------------------------------------- */

/**
 * 핵심 수치 격자 — **주역 카드 하나 + 보조 카드 셋**.
 *
 * 배당 소개 페이지에서 먼저 읽혀야 할 숫자는 하나(배당률)뿐이라 주역은 한 줄을 다 쓰고 크게 선다.
 * 보조 셋은 그 아래 3칸 카드. dl 의 자식은 dt/dd 묶음 div 만 오도록 보조 묶음은 `display: contents` 다.
 * 숫자에 색을 넣지 않는다(본문색) — 색은 카드 밖 크롬이 낸다.
 */
export const HeroMetric = styled.dl`
  margin: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${space[3]};
  min-width: 0;

  animation: ${revealIn} 640ms ${REVEAL_EASE} both;
  animation-delay: 160ms;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  ${media.down('mobileWide')} {
    gap: ${space[2]};
  }
`;

export const HeroMetricLead = styled.div`
  grid-column: 1 / -1;
  display: grid;
  gap: ${space[1]};
  padding: clamp(18px, 2.4vw, 24px);
  border-radius: ${CARD_RADIUS};
  ${cardElevation('raised')}
  min-width: 0;
`;

export const HeroMetricLabel = styled.dt`
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.textMuted};
`;

/** 이 화면의 대표 숫자(36~44px). */
export const HeroMetricValue = styled.dd`
  margin: 0;
  font-size: clamp(${font.size['5xl']}, 4vw, ${font.size['6xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.04em;
  line-height: 1.05;
  color: ${color.text};
  ${font.numeric};
  overflow-wrap: anywhere;
`;

export const HeroMetricCaption = styled.p`
  margin: 0;
  font-size: ${font.size.sm};
  color: ${color.textMuted};
  line-height: ${font.leading.snug};
`;

/** 보조 지표 묶음 — 격자에 녹아든다(dl 직계 자식 규칙). */
export const HeroMetricRows = styled.div`
  display: contents;
`;

export const HeroMetricRow = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: ${space[2]};
  padding: ${space[4]};
  border-radius: ${CARD_RADIUS};
  ${cardElevation('base')}
  min-width: 0;

  ${media.down('mobileWide')} {
    padding: ${space[3]};
  }
`;

export const HeroMetricRowLabel = styled.dt`
  font-size: ${font.size.xs};
  color: ${color.textMuted};
  font-weight: ${font.weight.medium};
  line-height: ${font.leading.snug};
  min-width: 0;
  word-break: keep-all;
`;

export const HeroMetricRowValue = styled.dd`
  margin: 0;
  font-size: clamp(${font.size.base}, 1.6vw, ${font.size.xl});
  font-weight: ${font.weight.bold};
  line-height: 1.2;
  color: ${color.text};
  ${font.numeric};
  word-break: keep-all;
  overflow-wrap: anywhere;
`;
