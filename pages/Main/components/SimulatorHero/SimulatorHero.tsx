import { memo } from 'react';
import { LineChart } from 'lucide-react';
import { PageHero } from '@/components/common';
import SettingsEntryButton from '@/pages/Main/components/SettingsEntryButton';
import ResultCaptureButton from '@/pages/Main/components/ResultCaptureButton';
import ResultShareButton from '@/pages/Main/components/ResultShareButton';
import { useResultCapture } from '@/pages/Main/hooks';
import { useDisplayCurrencyViewAtomValue } from '@/jotai';
import { SIMULATOR_COPY, TOUR_TARGET } from '@/shared/constants';
import { formatKRW } from '@/shared/utils';
import { CaptureAction, SettingsSlot } from './SimulatorHero.styled';
import type { SimulatorHeroProps } from './SimulatorHero.types';

/**
 * 시뮬레이터 히어로. 공용 `PageHero` 를 그대로 소비한다 — 이 화면만 다른 히어로를 쓰면
 * 페이지를 옮길 때마다 "어디를 봐야 하는지"를 다시 배우게 된다.
 *
 * 제목 레벨은 기본값 `h2` 다. `h1` 은 헤더 워드마크가 갖는다(확정 결정).
 *
 * `meta` 는 **표시 통화가 달러일 때만** 렌더한다 — 시세 기준일은 푸터(`MarketDataAsOf`)가,
 * 환율 위젯은 드로어가 이미 소유하고 있어 원화 모드에서는 여기 적을 새로운 근거가 없다.
 *
 * ### 액션 줄 (2026-12-14 개편)
 * `[공유][캡처]` 는 **아이콘 버튼**으로 오른쪽에 선다(접근 이름은 그대로 — "결과 공유" · 캡처 문구).
 * "투자 설정" 버튼은 **1단(980px 이하)에서만** 그린다(`showSettingsEntry`). PC 는 조건 패널이 결과 왼쪽에
 * 상시 서 있어 이 버튼이 할 일이 없다. 종전에는 스크롤하면 이 버튼이 헤더 아래에 고정됐는데
 * (구 useStickyHeroAction), 모바일에서는 하단 요약 바의 "조건 바꾸기"가 엄지 자리에서 그 역할을 맡는다.
 * 헤더의 구 "설정 열기" 버튼은 2026-07-29 에 삭제됐다 — 되돌리지 마라.
 */
function SimulatorHeroComponent({ drawerId, isSettingsOpen, onOpenSettings, showSettingsEntry = true }: SimulatorHeroProps) {
  /* 환율 조회·선호 통화에만 반응하는 파생 atom이라 폼 타건으로는 값이 바뀌지 않는다.
     `currency`는 환율이 없으면 원화로 떨어지는 **적용** 통화라 USD면 rate는 항상 있지만,
     타입상 null 가능이므로 근거 문장을 못 만들면 meta 자체를 렌더하지 않는다. */
  const display = useDisplayCurrencyViewAtomValue();
  const meta =
    display.currency === 'USD' && display.rate !== null
      ? `달러로 표시 중 · ${formatKRW(display.rate)} 기준`
      : undefined;

  /*
   * 결과 **이미지 저장**. 이 훅은 설계상 어떤 폼 원자도 구독하지 않으므로(시나리오 이름은 클릭 시점
   * 스냅샷) 히어로에서 불러도 타건 리렌더가 번지지 않는다.
   *
   * 결과가 없을 때를 따로 막지 않는다 — 파이프라인이 "저장할 결과가 아직 없습니다…" 안내를
   * 그 자리에서 띄운다(`resultCaptureError`). 조건부로 버튼을 숨기면 히어로 액션 줄의 폭이
   * 결과 유무에 따라 흔들린다.
   */
  const capture = useResultCapture();

  return (
    <PageHero
      icon={<LineChart size={20} strokeWidth={1.8} aria-hidden focusable={false} />}
      title={SIMULATOR_COPY.heroTitle}
      lede={SIMULATOR_COPY.heroLede}
      meta={meta}
      /*
       * ── 두 액션이 **한 슬롯**에 있다 (2026-08-17 사용자 지시: 캡처와 투자 설정 위치를 맞바꿔라) ──
       *
       * 순서가 `[캡처][투자 설정]` 이라 **투자 설정이 줄의 맨 오른쪽**이다. 종전에는 캡처가
       * `titleAction`(제목 줄 전용 슬롯)에 있어서 설정보다 오른쪽에 섰다.
       *
       * 🔴 왜 `titleAction` 을 안 쓰고 둘을 같은 슬롯에 넣었나 — 보이는 순서와 **DOM·포커스 순서가
       *    일치해야** 한다. 두 슬롯은 `actions` → `titleAction` 순으로 렌더되므로, 슬롯을 그대로 두고
       *    화면에서만 뒤집으면 탭 이동이 눈으로 보는 순서와 어긋난다.
       * ⚠ 대가를 알고 고른 것이다: `titleAction` 은 **어느 폭에서도 제목 줄에 남는** 슬롯이라,
       *   캡처 버튼이 ≤640 에서 제목 줄을 떠나 설정 버튼과 함께 아래 줄로 내려간다
       *   (2026-07-29 에 "좁은 화면에서도 제목 옆자리를 지킨다"고 정했던 것을 사용자 결정으로 바꿨다).
       *   되돌리려면 이 주석의 순서 문제(포커스 순서)를 먼저 해결하라.
       */
      actions={
        <>
          {/* 결과 공유(2026-11-09) — 드로어 맨 아래에만 있던 공유를 결과 바로 위에도 둔다. */}
          <CaptureAction>
            <ResultShareButton />
          </CaptureAction>
          <CaptureAction>
            <ResultCaptureButton
              isCapturing={capture.isCapturing}
              failure={capture.failure}
              onCapture={capture.captureResult}
              onDismissFailure={capture.dismissFailure}
            />
          </CaptureAction>
          {showSettingsEntry ? (
            <SettingsSlot
              /*
               * 개발 도구(tools/dev/headerprobe.mjs)가 이 표식으로 설정 진입 버튼을 집는다.
               * ⚠ 이 버튼은 이제 고정(pin)되지 않는다 — 프로브의 "헤더 아래 고정" 검사는 이 화면에서 기대값이 바뀌었다.
               */
              data-hero-action="settings"
            >
              <SettingsEntryButton
                variant="hero"
                drawerId={drawerId}
                isOpen={isSettingsOpen}
                onOpen={onOpenSettings}
                /* 투어 1단계의 앵커. 1단에서는 이 버튼이 조건으로 가는 상시 진입점이다(PC 에서는 버튼이 없으므로
                   투어가 이 단계를 건너뛰고 왼쪽 패널의 종목·투자 설정 단계로 바로 간다 — 보이는 대상만 남기는 규칙).
                   test/main/tourAnchors.test.tsx 가 앵커를 지킨다. */
                dataTour={TOUR_TARGET.openSettings}
              />
            </SettingsSlot>
          ) : null}
        </>
      }
    />
  );
}

const SimulatorHero = memo(SimulatorHeroComponent);

export default SimulatorHero;
