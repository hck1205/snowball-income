import { memo, useId } from 'react';
import { SIMULATOR_COPY } from '@/shared/constants';
import { AsideBody, AsideHead, AsideLede, AsideRoot, AsideTitle } from './SettingsAside.styled';
import type { SettingsAsideProps } from './SettingsAside.types';

/**
 * PC(981px 이상) 2단의 **왼쪽 투자 조건 패널**(2026-12-14 개편 — docs/redesign/BRIEF.md §4 시뮬레이터).
 *
 * 이 컴포넌트는 **자리만** 만든다 — 안의 종목·투자 조건·도구 카드는 설정 드로어와 같은 한 벌의 본문
 * (`MainLeftPanel`)이 `SettingsDrawer` 의 포털 상자에 담겨 옮겨 온다. 그래서 입력 컴포넌트의 로직·검증·상태 연결은
 * 드로어에 있을 때와 하나도 다르지 않다.
 *
 * 패널은 결과와 나란히 서고 스크롤해도 헤더 아래에 붙어 있다 — "조건을 바꿔 가며 숫자가 변하는 것을 본다"가
 * 이 화면의 핵심 경험이라, 입력을 서랍 뒤에 숨기지 않는다.
 */
function SettingsAsideComponent({ id, onBodyElement, onPanelElement }: SettingsAsideProps) {
  const titleId = useId();

  return (
    <AsideRoot id={id} ref={onPanelElement} aria-labelledby={titleId} tabIndex={-1}>
      <AsideHead>
        <AsideTitle id={titleId}>{SIMULATOR_COPY.settingsAsideTitle}</AsideTitle>
        <AsideLede>{SIMULATOR_COPY.settingsAsideLede}</AsideLede>
      </AsideHead>
      <AsideBody ref={onBodyElement} />
    </AsideRoot>
  );
}

const SettingsAside = memo(SettingsAsideComponent);

export default SettingsAside;
