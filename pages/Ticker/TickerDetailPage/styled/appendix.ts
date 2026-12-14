import styled from '@emotion/styled';
import { CARD_RADIUS, appHeaderHeight, cardElevation, color, font, media, space } from '@/shared/styles';
import { MEASURE } from './metrics';

/* -------------------------------------------------------------------------- */
/* 부록 틀 — 보유 종목 / 참고 지표 / FAQ / 관련 티커가 공유하는 껍데기               */
/* -------------------------------------------------------------------------- */

/**
 * 부록 블록.
 *
 * 2026-12-13 개편: 본문 장과 같은 **흰 카드**다(문서 전체가 같은 카드 문법으로 읽힌다).
 * 🔴 `$plain` 은 안에 카드 격자(관련 티커 PickCard)를 품는 블록용이다 — 카드 안 카드 금지라
 * 그 블록만 캔버스 위에 머리 + 격자로 선다.
 */
export const Appendix = styled.section<{ $plain?: boolean }>`
  scroll-margin-top: calc(${appHeaderHeight} + ${space[4]});
  display: grid;
  gap: ${space[5]};
  min-width: 0;
  ${({ $plain }) =>
    $plain
      ? ''
      : `
    padding: clamp(20px, 3vw, 36px);
    border-radius: ${CARD_RADIUS};
    ${cardElevation('base')}
  `}

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 4px;
  }

  ${media.down('layout')} {
    scroll-margin-top: calc(${appHeaderHeight} + 72px);
  }
`;

export const AppendixHead = styled.div`
  display: grid;
  gap: ${space[2]};
  min-width: 0;
`;

/** 제목 줄 — [아이콘 타일] 제목. 타일은 장식이라(aria-hidden) 제목 글자가 항상 옆에 선다. */
export const AppendixTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  min-width: 0;
`;

export const AppendixHeading = styled.h2`
  margin: 0;
  min-width: 0;
  font-size: clamp(${font.size['2xl']}, 2.2vw, ${font.size['3xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.03em;
  line-height: ${font.leading.tight};
  color: ${color.text};
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

export const AppendixNote = styled.p`
  margin: 0;
  max-width: ${MEASURE};
  font-size: ${font.size.base};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};

  a {
    color: ${color.brandText};
    font-weight: ${font.weight.semibold};
  }
`;
