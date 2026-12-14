import styled from '@emotion/styled';

/**
 * 드로어 본문 안에서 설정 본문 상자가 붙는 자리.
 * 상자를 감싸는 껍데기일 뿐이라 `display: contents` — 드로어 본문의 격자 간격(카드 사이 16px)을 그대로 받는다.
 */
export const SettingsPanelSlot = styled.div`
  display: contents;
`;
