import styled from '@emotion/styled';
import { pageHue, radius, space } from '@/shared/styles';

/**
 * 결과 요약 카드의 **바깥 껍데기** — 카드 자체에는 손대지 않고 좌측에 6px 세로 레일 하나만 얹는다.
 *
 * 왜 있는가: 이 카드는 시뮬레이터에서 유일한 주역(raised)인데 그 격을 만드는 수단이 그림자 하나뿐이라,
 * 라이트 모드에서는 아래 본문 카드들과 거의 같은 무게로 보였다. 레일은 **면이 아니라 선**이라
 * 색면 예산(tintscan 은 폭 180px 이상만 면으로 센다)을 한 칸도 쓰지 않으면서 "여기가 시작점"을 말한다.
 * 색은 페이지 얼굴색(--sb-page-hue, 시뮬레이터는 identity)이라 히어로·활성 내비와 같은 말을 한다.
 *
 * 🔴 이 레일 위에는 **아무것도 얹지 마라.** 대비 테스트가 볼 수 없는 파생값이라 텍스트를 올릴 수
 * 없다(shared/styles/pageHue.ts 의 계약 — 정당한 소비처는 비텍스트 장식뿐이다).
 *
 * 위아래로 24px 씩 물려 두는 이유: 카드 반경이 24~28px 라 그보다 끝까지 붙이면 레일이 둥근 모서리
 * 바깥으로 삐져나온다.
 */
export const SummaryCardShell = styled.div`
  position: relative;
  min-width: 0;
  width: 100%;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 24px;
    bottom: 24px;
    width: 6px;
    /* 네 모서리 균일 pill = 폭 6px 의 캡슐. 비균일 선언은 얇은 면에서 조용히 각져 보인다. */
    border-radius: ${radius.pill};
    background: ${pageHue};
    pointer-events: none;
    /*
     * 🔴 z-index 가 없으면 **레일이 카드 뒤로 사라진다**(2026-08-03 실측: 계산값은 6px·identity 인데
     * 화면에는 한 픽셀도 안 보였다). 공용 Card 는 contain: layout 을 걸어 스택 컨텍스트를 만들고,
     * 그런 요소는 위치 지정이 없어도 **z-index:0 자리에서** 칠해진다 — 같은 층에서는 트리 순서가
     * 이기므로 뒤에 오는 카드가 앞선 이 의사요소를 덮는다. 1 로 올려 카드 위에 세운다.
     */
    z-index: 1;
  }
`;

/**
 * **핵심 지표 4칸**(2026-12-14 개편 — docs/redesign/BRIEF.md §4 "결과 맨 위 핵심 지표 3~4개 큰 숫자").
 *
 * 넷은 서로 대등한 질문의 답이라(월 배당 · 목표 · 최종 자산 · 누적 배당) 같은 크기(lead)로 2×2 에 선다.
 * 순서가 위계다 — 이 화면의 질문("매달 얼마 받나")의 답인 월 배당이 왼쪽 위다.
 *
 * 🔴 열 최소폭 260px — 정밀 표기 금액("₩512,345,678", 12자)이 lead 크기(24~32px)에서 **잘리지 않는** 폭이다.
 *    4칸 한 줄(칸당 ~170px)로 두면 1280px 에서도 최종 자산이 말줄임으로 잘렸다. 좁은 폭에서는 1열로 쌓인다.
 */
export const KpiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
  gap: ${space[2]};
`;

/**
 * 보조 지표(최근 실지급 · 누적 세금 · ISA 정산세). 핵심 4칸 **아래**에 작게(default) 깔린다 —
 * 지우지 않고 물러나게 한다(spec 02 §5.4 의 타일은 전부 그대로다).
 */
export const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
  gap: ${space[2]};
  margin-top: ${space[2]};
`;
