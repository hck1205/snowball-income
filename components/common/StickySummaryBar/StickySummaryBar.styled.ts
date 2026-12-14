import styled from '@emotion/styled';
import { bottomNavHeight, color, font, media, shadow, space, zIndex } from '@/shared/styles';
import type { StickySummaryBarVisibility } from './StickySummaryBar.types';

/** 바의 내용 높이(패딩 제외). 아래 자리지킴이가 같은 값을 써서 본문 끝이 바 밑에 깔리지 않게 한다. */
const BAR_CONTENT_HEIGHT = '56px';
const BAR_PADDING_BLOCK = space[3];

const visibility = (mode: StickySummaryBarVisibility, shown: string): string =>
  mode === 'always'
    ? `display: ${shown};`
    : `
  display: none;

  ${media.down('layout')} {
    display: ${shown};
  }
`;

/**
 * 화면 아래에 붙는 요약 바. **하단 탭바 위**에 선다 — `bottom` 에 탭바 높이를 더한다
 * (탭바가 없는 폭·화면에서는 그 값이 0px 이다. 규약: shared/styles/headerSurface.ts).
 *
 * 🔴 `transform`·`filter`·`backdrop-filter` 를 얹지 마라 — 이 바 안에서 여는 팝오버·시트의
 *    컨테이닝 블록이 바뀐다(tokens.ts zIndex 주석).
 */
export const BarRoot = styled.section<{ $visibility: StickySummaryBarVisibility }>`
  position: fixed;
  left: 0;
  right: 0;
  bottom: ${bottomNavHeight};
  z-index: ${zIndex.stickyAction};
  align-items: center;
  gap: ${space[3]};
  min-height: ${BAR_CONTENT_HEIGHT};
  box-sizing: content-box;
  /* 탭바가 있으면 safe-area 는 탭바가 이미 먹었다. 없을 때만 여기서 더한다. */
  padding: ${BAR_PADDING_BLOCK} ${space[4]} max(${BAR_PADDING_BLOCK}, calc(env(safe-area-inset-bottom, 0px) - ${bottomNavHeight}));
  background: ${color.surfaceRaised};
  border-top: 1px solid ${color.border};
  box-shadow: ${shadow.e3};
  color: ${color.text};
  ${({ $visibility }) => visibility($visibility, 'flex')}
`;

export const BarText = styled.div`
  display: grid;
  gap: 2px;
  flex: 1 1 auto;
  min-width: 0;
`;

export const BarLabel = styled.span`
  color: ${color.textSecondary};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.medium};
  line-height: ${font.leading.tight};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

/* 대표 숫자 — 금액은 본문색. 숫자 서체 + 자릿수 정렬. */
export const BarValue = styled.strong`
  color: ${color.text};
  font-family: ${font.dataNumeric};
  font-size: ${font.size['3xl']};
  font-weight: ${font.weight.extrabold};
  line-height: ${font.leading.tight};
  letter-spacing: -0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  ${font.numeric}
`;

export const BarHint = styled.span`
  color: ${color.textMuted};
  font-size: ${font.size.xs};
  line-height: ${font.leading.tight};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const BarAction = styled.div`
  display: flex;
  align-items: center;
  flex: 0 0 auto;
`;

/** 바가 덮는 만큼 본문 끝을 밀어 주는 자리지킴이(장식 — 보조기기에 노출하지 않는다). */
export const BarSpacer = styled.div<{ $visibility: StickySummaryBarVisibility }>`
  height: calc(${BAR_CONTENT_HEIGHT} + ${BAR_PADDING_BLOCK} * 2);
  ${({ $visibility }) => visibility($visibility, 'block')}
`;
