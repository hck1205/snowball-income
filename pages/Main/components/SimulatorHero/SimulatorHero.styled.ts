import styled from '@emotion/styled';

/**
 * 히어로 액션 줄에서 **아이콘 버튼(공유 · 캡처)이 앉는 자리**.
 *
 * `&&&` 로 특이도를 올리는 이유: 공용 `HeroActions` 가 좁은 폭에서 `> * { flex: 1 1 auto }` 로
 * 자식을 전폭으로 늘린다. 주 행동("투자 설정")은 그래야 맞지만, 아이콘 하나짜리 버튼까지
 * 화면 폭만큼 늘어나면 어색하다 — 여기만 고유 폭을 지킨다.
 */
export const CaptureAction = styled.div`
  display: flex;
  align-items: center;

  &&& {
    flex: 0 0 auto;
  }
`;

/**
 * 히어로의 "투자 설정" 버튼 자리 — **1단(980px 이하)에서만** 렌더된다(PC 는 왼쪽 조건 패널이 상시 선다).
 *
 * `HeroActions` 는 좁은 폭(mobileWide↓)에서 자식을 전폭으로 늘린다 — 그 규칙이 버튼까지 닿도록
 * 슬롯도 같은 flex 규칙을 그대로 넘겨준다(래퍼가 생겼다고 모바일 모양이 달라지면 안 된다).
 *
 * 종전의 스크롤 고정(position: fixed 승격, 구 useStickyHeroAction)은 2026-12-14 개편에서 지웠다 —
 * 모바일의 상시 진입점은 화면 아래 요약 바의 "조건 바꾸기"다(엄지 자리, 하단 탭바 위).
 */
export const SettingsSlot = styled.div`
  display: flex;
  min-width: 0;

  > * {
    flex: 1 1 auto;
  }
`;
