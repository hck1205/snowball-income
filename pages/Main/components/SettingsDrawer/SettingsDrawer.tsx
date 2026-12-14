import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SideDrawer } from '@/components/common';
import { SIMULATOR_COPY } from '@/shared/constants';
// 형제 폴더 직접 참조 — 상위 배럴(@/pages/Main/components)은 이 파일 자신도 재수출해 import 순환이 된다.
import MainLeftPanel from '../MainLeftPanel';
import { SettingsPanelSlot } from './SettingsDrawer.styled';
import type { SettingsDrawerProps } from './SettingsDrawer.types';

/** 본문을 담아 옮겨 다니는 상자. `display: contents` 라 부모(드로어 본문·왼쪽 패널)의 격자 간격을 그대로 받는다. */
const createPanelHost = (): HTMLDivElement | null => {
  if (typeof document === 'undefined') return null;
  const host = document.createElement('div');
  host.style.display = 'contents';
  return host;
};

/**
 * 투자 설정 드로어 — 공용 `SideDrawer` 껍데기 + 좌패널(`MainLeftPanel`) 본문.
 *
 * 🔴 **조건부 마운트로 바꾸지 마라**(`{isOpen && <MainLeftPanel/>}`). 좌패널은
 *  ①IndexedDB 하이드레이션 트리거와 ②`onHydratedChange`·`onRegisterRetryCloudSave`·
 *  `onRegisterResumeConflict` 세 배선의 소유자다. 언마운트하면 우패널이 영구 로더로 굳고
 *  드로어를 여닫을 때마다 자동저장 flush 가 IndexedDB 쓰기를 유발한다.
 *  `SideDrawer` 는 패널을 항상 마운트하고 열림만 CSS 로 표현하므로 그대로 두면 된다.
 *
 * ### PC 2단 — 본문이 왼쪽 패널로 **자리만 옮긴다** (2026-12-14 개편)
 * 981px 이상에서는 조건 패널이 결과 왼쪽에 상시 선다(docs/redesign/BRIEF.md §1-2 "입력이 곧 결과").
 * 같은 본문을 왼쪽에 하나 더 마운트하면 위 소유권(하이드레이션·자동저장·배선 3종)이 두 벌이 된다.
 * 그래서 본문은 **늘 하나**이고, 그것을 담은 상자(`host`)만 드로어 안 ↔ 왼쪽 패널 사이로 DOM 이동한다.
 *  - React 쪽에서 본문은 언제나 이 컴포넌트의 포털 자식이다 → 폭이 바뀌어도 **리마운트되지 않는다**
 *    (입력 중이던 값·접힘 상태·하이드레이션이 그대로다). 포털 대상(`host`)은 평생 같은 요소다.
 *  - 상자를 어디에 붙일지는 `inlineTarget` 이 정한다. 있으면 그 안, 없으면 드로어 본문 안.
 *  - 왼쪽 패널에 서 있는 동안 드로어는 **열리지 않는다**(본문이 비어 있으므로).
 */
function SettingsDrawerComponent({
  drawerId,
  isOpen,
  onClose,
  onHydratedChange,
  onRegisterRetryCloudSave,
  onRegisterResumeConflict,
  inlineTarget = null
}: SettingsDrawerProps) {
  const [host] = useState(createPanelHost);
  const drawerSlotRef = useRef<HTMLDivElement | null>(null);
  const isInline = inlineTarget !== null;

  /* 페인트 전에 옮긴다 — 한 프레임이라도 빈 왼쪽 패널·빈 드로어가 보이지 않게. */
  useLayoutEffect(() => {
    const target = inlineTarget ?? drawerSlotRef.current;
    if (!host || !target || host.parentNode === target) return;
    target.appendChild(host);
  }, [host, inlineTarget]);

  /* 상자는 React 가 만든 노드가 아니라 언마운트 때 스스로 떼어 낸다(포털 자식은 React 가 먼저 비운다). */
  useEffect(() => () => host?.remove(), [host]);

  const panel = (
    <MainLeftPanel
      onHydratedChange={onHydratedChange}
      onRegisterRetryCloudSave={onRegisterRetryCloudSave}
      onRegisterResumeConflict={onRegisterResumeConflict}
    />
  );

  return (
    <>
      <SideDrawer
        id={drawerId}
        isOpen={isOpen && !isInline}
        title={SIMULATOR_COPY.settingsTitle}
        closeLabel={SIMULATOR_COPY.settingsClose}
        /*
         * 기본값(400px)보다 넓힌다(2026-08-11 사용자 지시). 이 드로어는 "고르고 닫는 피커"가 아니라
         * **여러 입력을 나란히 놓고 만지는 작업면**이다 — 400px 에서는 숫자 입력이 한 줄에 하나씩
         * 떨어져 세로로 길어졌다. 폼 그리드(`ConfigInputGrid`)가 컨테이너 쿼리로 2열을 쓰는 폭이라
         * 늘린 만큼 그대로 세로 길이가 줄어든다.
         * ⚠ vw 상한을 92 → 96 으로 함께 올린다 — 좁은 화면에서 560px 에 닿지 못하면 고정폭만 커진 셈이다.
         */
        width="min(96vw, 560px)"
        onClose={onClose}
      >
        {/* 문서(document)가 없는 환경에서는 상자를 만들 수 없으니 예전처럼 드로어 안에 바로 그린다. */}
        <SettingsPanelSlot ref={drawerSlotRef}>{host ? null : panel}</SettingsPanelSlot>
      </SideDrawer>
      {host ? createPortal(panel, host) : null}
    </>
  );
}

const SettingsDrawer = memo(SettingsDrawerComponent);

export default SettingsDrawer;
