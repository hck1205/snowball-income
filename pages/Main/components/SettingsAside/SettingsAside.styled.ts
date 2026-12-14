import styled from '@emotion/styled';
import { CalculatorAside } from '@/components/common';
import { color, font, space } from '@/shared/styles';

/**
 * PC 2단의 왼쪽 — 투자 조건 패널. 공용 `CalculatorAside`(헤더 아래 sticky · 화면보다 길면 자기 안에서 스크롤)를 그대로 쓴다.
 *
 * 포커스 링: "조건 수정"·"조건 바꾸기"를 누르면 패널 자체로 포커스가 온다(tabindex -1). 마우스로 눌렀을 때까지
 * 테두리를 그리면 결과 옆에 파란 상자가 번쩍인다 — 키보드 포커스(focus-visible)에만 링을 그린다.
 */
export const AsideRoot = styled(CalculatorAside)`
  align-content: start;
  /* 스크롤 막대가 카드 그림자를 자르지 않게 안쪽 여백을 조금 둔다(카드 그림자 blur 가 이 폭 안에 든다). */
  padding: ${space[1]} ${space[1]} ${space[4]};
  outline: none;

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }
`;

/** 패널 머리 — 제목 한 줄 + 한 줄 설명. 카드 바깥에서 카드 묶음에 이름을 붙인다. */
export const AsideHead = styled.header`
  display: grid;
  gap: 2px;
  padding: 0 ${space[1]};
`;

export const AsideTitle = styled.h2`
  margin: 0;
  font-size: ${font.size['2xl']};
  font-weight: ${font.weight.extrabold};
  line-height: ${font.leading.tight};
  letter-spacing: -0.02em;
  color: ${color.text};
`;

export const AsideLede = styled.p`
  margin: 0;
  font-size: ${font.size.sm};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
  word-break: keep-all;
`;

/**
 * 설정 본문(종목 · 투자 조건 · 도구 카드)이 붙는 자리.
 *
 * 🔴 `container-type: inline-size` — 투자 조건 폼(`ConfigInputGrid`)은 **컨테이너 폭**으로 1열/2열을 고른다.
 *    드로어에서는 드로어 본문이 그 컨테이너였고, 여기서는 이 요소가 맡는다(패널 폭 320~400px → 1열).
 * ⚠ 이 속성은 position: fixed 자손의 기준 상자를 가로챈다 — 본문 안의 오버레이(공유 창·충돌 모달)는
 *   이미 document.body 로 포털해 그리므로 영향이 없다(드로어 본문과 같은 조건이다).
 */
export const AsideBody = styled.div`
  display: grid;
  gap: ${space[4]};
  align-content: start;
  min-width: 0;
  container-type: inline-size;
`;
