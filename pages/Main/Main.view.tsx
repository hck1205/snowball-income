import { Global } from "@emotion/react";
import {
  lazy,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  FeatureLayout,
  MainContent,
  SkipLink,
} from "@/pages/Main/Main.shared.styled";
import {
  CalculatorMain,
  CalculatorSplit,
  PageFooterSlotProvider,
} from "@/components/common";
import AppHeader from "@/components/AppHeader";
import TourGuide from "@/components/TourGuide";
import MarketIndexStrip from "@/components/MarketIndexStrip";
import { CloudSyncIndicator } from "@/components/CloudSyncIndicator";
import { isCommunityEnabled } from "@/shared/lib/supabase";
import {
  useIsConfigDrawerOpenAtomValue,
  useIsTickerModalOpenAtomValue,
  useSetIsConfigDrawerOpenWrite,
} from "@/jotai";
import { PageFooter } from "@/components/common";
import HelpModal from "./components/HelpModal";
import {
  MainContentLoader,
  MainOverflowMenu,
  MainRightPanel,
  MarketDataAsOf,
  SettingsAside,
  SettingsDrawer,
  SimulatorHero,
} from "./components";
import { useSplitLayout } from "./hooks";
import { globalStyle } from "./Main.styled";
import type { MainViewProps } from "./Main.types";

/**
 * TickerModal만 지연 로딩한다.
 *
 * 이 모달은 상장 티커 자동완성 JSON(~1.2MB)을 끌고 온다. 프리셋만 쓰는 사용자는 열지도 않는 화면이라
 * 첫 로드에서 받을 이유가 없다.
 *
 * ⚠ 예전에는 `MODE === "test" ? StaticImport : lazy(...)` 형태였는데, 그 정적 import 한 줄이
 *    코드 스플리팅을 통째로 무력화하고 있었다. 롤업은 어떤 모듈이 정적·동적으로 동시에 import되면
 *    그 모듈을 부모 청크에 넣어버린다. 그래서 lazy()를 걸어놨는데도 티커 JSON이 계속 엔트리에 박혀 있었다.
 *    (같은 이유로 ./components 배럴에서도 TickerModal re-export를 뺐다.)
 *
 * HelpModal은 일부러 정적 import로 남긴다 — 청크가 2KB뿐이라 쪼개도 얻는 게 없고,
 * 도움말 `?`를 누를 때마다 네트워크 왕복이 끼는 게 오히려 손해다.
 */
const TickerModal = lazy(() => import("./components/TickerModal"));

function MainViewComponent({ viewModel }: MainViewProps) {
  const isConfigDrawerOpen = useIsConfigDrawerOpenAtomValue();
  const setIsConfigDrawerOpen = useSetIsConfigDrawerOpenWrite();

  /**
   * 열렸을 때만 마운트한다 — lazy()는 "렌더되는 순간" import를 시작하기 때문이다.
   * TickerModal은 닫혀 있을 때 내부적으로 null을 반환할 뿐 계속 렌더되고 있었고, 그래서
   * 첫 페이지 로드에 티커 JSON 청크(~960KB)가 그대로 받아지고 있었다.
   * 모달 상태는 전부 jotai 원자에 있으므로(내부 useState 없음) 마운트 시점만 늦출 뿐 동작은 동일하다.
   */
  const isTickerModalOpen = useIsTickerModalOpenAtomValue();
  const openConfigDrawer = useCallback(
    () => setIsConfigDrawerOpen(true),
    [setIsConfigDrawerOpen],
  );
  const closeConfigDrawer = useCallback(
    () => setIsConfigDrawerOpen(false),
    [setIsConfigDrawerOpen],
  );

  /**
   * 설정 드로어의 id. 여는 버튼 2자리(히어로 sticky 도크 · 조건 스트립)와 열리는 패널(`SettingsDrawer`)이
   * 서로 다른 서브트리에 살기 때문에 두 곳의 공통 조상인 여기서 만들어 `aria-controls` ↔ `id`를 맺어 준다.
   */
  const configDrawerId = useId();
  const settingsAsideId = useId();

  /**
   * 🔴 2026-12-14 개편 — **PC(981px 이상)는 좌 조건 · 우 결과 2단**(docs/redesign/BRIEF.md §4).
   * 조건 패널(`SettingsAside`)이 결과 옆에 상시 서고, 드로어 본문이었던 `MainLeftPanel` 이 그 안으로
   * **자리만 옮긴다**(`SettingsDrawer` 의 `inlineTarget` — 본문은 언제나 한 벌이다, 그 파일 머리말).
   * 980px 이하는 예전처럼 결과가 본문이고 조건은 드로어(바텀시트)로 연다.
   */
  const isSplitLayout = useSplitLayout();
  const [asideBody, setAsideBody] = useState<HTMLDivElement | null>(null);
  const asidePanelRef = useRef<HTMLElement | null>(null);
  const setAsidePanel = useCallback((element: HTMLElement | null) => {
    asidePanelRef.current = element;
  }, []);

  /*
   * PC 에서 "설정을 열어 달라"는 요청 = **왼쪽 패널로 포커스를 옮겨 달라**는 뜻이다.
   * 드로어를 여는 곳은 여럿이다(조건 스트립 "조건 수정" · 빈 상태 "투자 조건 열기" · 목표 입력 포커스 요청).
   * 그 호출부를 하나하나 폭으로 가르지 않고 **여기 한 곳**에서 받는다 — 2단에서는 열림 신호를 곧바로 내리고
   * (드로어 결과 스트립이 왼쪽 패널에 사본으로 서지 않게) 패널에 포커스를 준다.
   * ⚠ 포커스는 한 프레임 미룬다. 목표 입력 포커스 요청은 자기 rAF 로 입력칸에 먼저 포커스를 주는데,
   *   그 입력칸이 이미 패널 안이면 여기서 덮어쓰지 않는다. 정리 함수로 rAF 를 취소하지 않는 이유:
   *   열림 신호를 내리는 순간 이 이펙트가 다시 돌아 정리가 먼저 실행된다 — 취소하면 포커스가 영영 안 온다.
   */
  useEffect(() => {
    if (!isSplitLayout || !isConfigDrawerOpen) return;
    setIsConfigDrawerOpen(false);
    const focusPanel = () => {
      const panel = asidePanelRef.current;
      if (!panel || panel.contains(document.activeElement)) return;
      panel.focus({ preventScroll: true });
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(focusPanel);
    else focusPanel();
  }, [isConfigDrawerOpen, isSplitLayout, setIsConfigDrawerOpen]);

  /* 설정을 여는 버튼들이 가리키는 패널 — PC 는 늘 펼쳐져 있는 왼쪽 패널, 그 밖은 드로어. */
  const settingsTargetId = isSplitLayout ? settingsAsideId : configDrawerId;
  const isSettingsVisible = isSplitLayout || isConfigDrawerOpen;

  /**
   * IndexedDB 하이드레이션 게이트. 좌패널(MainLeftPanel)이 하이드레이션 트리거를 소유하므로
   * 그 완료 신호를 `onHydratedChange`로 끌어올려 여기서 받는다. 우패널 결과는 좌패널과 같은
   * atom 하이드레이션에 깜빡이므로, 이 신호로 결과 렌더를 함께 홀딩해 기본값→저장값 이중 렌더를 없앤다.
   *
   * 좌패널은 자기 내부에서 홀딩한다(트리거 유지 필요 → 게이트로 언마운트하면 데드락). 우패널만 여기서 게이트.
   */
  const [isPortfolioHydrated, setIsPortfolioHydrated] = useState(false);

  /**
   * 클라우드 저장 실패 인디케이터(헤더)의 "다시 시도" 배선.
   *
   * 실제 재시도(retryCloudSave)는 usePortfolioPersistence가 소유하고, 그 훅은 리렌더 회귀를 막기 위해
   * MainLeftPanel 안에만 산다(모든 폼/포트폴리오 atom을 구독하므로 여기로 hoist하면 매 타건 리렌더).
   * 그래서 좌패널이 자기 retry 함수를 ref에 등록만 하고, 헤더는 안정적인 래퍼로 그것을 호출한다.
   * ref 갱신은 setState가 아니라 대입이라 Main.view/헤더 크롬은 리렌더되지 않는다(memo 유지).
   */
  const retryCloudSaveRef = useRef<(() => void) | null>(null);
  const registerRetryCloudSave = useCallback((fn: (() => void) | null) => {
    retryCloudSaveRef.current = fn;
  }, []);
  const handleRetryCloudSave = useCallback(() => {
    retryCloudSaveRef.current?.();
  }, []);

  /**
   * 클라우드 동기화 '충돌(동기화 보류)' 인디케이터(헤더)의 "다시 열기" 배선.
   *
   * 충돌 모달과 이연 상태는 MainLeftPanel(useCloudWorkspaceSync 배선처)이 소유하므로, retryCloudSave와
   * 똑같이 좌패널이 재개봉 함수를 ref에 등록만 하고, 헤더는 안정적인 래퍼로 그것을 호출한다(memo 유지).
   */
  const resumeConflictRef = useRef<(() => void) | null>(null);
  const registerResumeConflict = useCallback((fn: (() => void) | null) => {
    resumeConflictRef.current = fn;
  }, []);
  const handleResumeConflict = useCallback(() => {
    resumeConflictRef.current?.();
  }, []);

  const {
    closeHelp,
    closeTickerModal,
    deleteTicker,
    handleBackdropClick,
    openHelpExpectedTotalReturn,
    saveTicker,
  } = viewModel;

  return (
    <>
      <Global styles={globalStyle} />
      <SkipLink href="#main-content">본문으로 건너뛰기</SkipLink>
      {/* 전 페이지 공통 헤더. 전폭 sticky 바라 `FeatureLayout`(max-width 1200) **밖**에 둔다 —
          좌우 끝선은 AppHeader의 HeaderInner가 같은 max-width/여백을 써서 맞춘다.
          로그인(AuthControl)·더보기·라우트 메뉴는 AppHeader가 직접 그린다(여기서 조립하지 않는다).

          🔴 설정 드로어를 여는 버튼은 **헤더에 없다**(2026-07-29 사용자 결정). PC 는 조건 패널이 왼쪽에
          상시 서고, 모바일은 히어로의 "투자 설정"과 하단 요약 바의 "조건 바꾸기"(엄지 자리, 스크롤 어디서든
          닿는다)가 진입점이다(2026-12-14 개편). 헤더로 되돌리지 말 것. */}
      {/*
        🔴 푸터 착지점. 시뮬레이터는 자체 셸(FeatureLayout)을 쓰지만 **푸터 배치 규약은 공용**이다 —
        `TickerPageShell` 과 같은 Provider 를 써서 푸터가 `FeatureLayout`(max-width 1200) **밖**,
        헤더와 같은 층에 전폭으로 선다. 이걸 빼면 이 화면만 폭 1160 짜리 띠가 된다(사용자 신고 2026-08-03).
      */}
      <PageFooterSlotProvider>
        <AppHeader
          brandAs="h1"
          // 클라우드 저장 상태를 워드마크 오른쪽에 둔다. 저장 중/실패만 노출(평상시 숨김), 실패는 무음 금지.
          status={
            isCommunityEnabled ? (
              <CloudSyncIndicator
                variant="header"
                onRetry={handleRetryCloudSave}
                onResume={handleResumeConflict}
              />
            ) : null
          }
          /* 시뮬레이터만 "PDF 리포트 저장"과 튜토리얼이 붙은 자체 더보기를 쓴다 — 그 상태·동작은
           MainOverflowMenu가 소유하고(HeaderOverflowMenu는 전 페이지 공유라 시뮬레이터 데이터에
           결합시키지 않는다), 구독은 불리언 2개로 좁혀져 있어 타건 리렌더가 헤더로 번지지 않는다. */
          overflowMenu={<MainOverflowMenu />}
          /* TourGuide는 코치마크 오버레이 전용이다 — 헤더 줄에는 아무것도 그리지 않고 포털로만 뜬다.
           실행 트리거는 더보기 메뉴가 소유한다(tourLaunchRequestAtom bump). */
          actions={<TourGuide />}
        />
        {/*
          `data-page-column` — 이 화면의 **끝선을 정의하는 박스**라는 표식이다(2026-08-17 신설).
          종전 소비자(고정 설정 버튼의 우측 좌표를 잡던 useStickyHeroAction)는 2026-12-14 개편에서 지웠다.
          표식은 개발 도구(tools/dev)가 화면 끝선을 집는 데 쓸 수 있어 남겨 둔다.
        */}
        <FeatureLayout data-page-column>
          <MainContent id="main-content">
            {/* 🔴 페이지 맨 위의 참고 시세 — 캘린더·내 포트폴리오와 같은 자리다(2026-08-02).
              헤더에 얹었다가 되돌렸다: 헤더는 전 라우트에 상시 있어 시세가 필요 없는 화면까지 따라다녔다. */}
            <MarketIndexStrip />

            <SimulatorHero
              drawerId={configDrawerId}
              isSettingsOpen={isConfigDrawerOpen}
              onOpenSettings={openConfigDrawer}
              /* PC 는 조건 패널이 왼쪽에 상시 있어 "투자 설정" 버튼이 할 일이 없다 — 1단에서만 그린다. */
              showSettingsEntry={!isSplitLayout}
            />

            {/*
              🔴 좌 조건 · 우 결과 2단(PC). 1단(980px 이하)에서는 왼쪽 칸을 아예 만들지 않고 결과만 흐른다.
              격자 경계(CalculatorSplit 의 media.up('layout'))와 JS 판정(useSplitLayout)은 같은 토큰에서 나온다.
            */}
            <CalculatorSplit>
              {isSplitLayout ? (
                <SettingsAside
                  id={settingsAsideId}
                  onBodyElement={setAsideBody}
                  onPanelElement={setAsidePanel}
                />
              ) : null}
              <CalculatorMain>
                {isPortfolioHydrated ? (
                  <MainRightPanel
                    configDrawerId={settingsTargetId}
                    isSettingsVisible={isSettingsVisible}
                    isSplitLayout={isSplitLayout}
                  />
                ) : (
                  <MainContentLoader
                    label="결과를 불러오는 중…"
                    minHeight="480px"
                    variant="result"
                  />
                )}
              </CalculatorMain>
            </CalculatorSplit>

            {/* 🔴 조건부 마운트로 바꾸지 마라 — 좌패널이 하이드레이션 트리거와 ref 배선 3종을 소유한다
              (자세한 이유는 SettingsDrawer 주석). 드로어 패널은 항상 마운트되고 열림은 CSS가 정한다.
              PC 에서는 같은 본문이 왼쪽 패널(inlineTarget)로 자리만 옮기고 드로어는 열리지 않는다. */}
            <SettingsDrawer
              drawerId={configDrawerId}
              isOpen={isConfigDrawerOpen}
              onClose={closeConfigDrawer}
              onHydratedChange={setIsPortfolioHydrated}
              onRegisterRetryCloudSave={registerRetryCloudSave}
              onRegisterResumeConflict={registerResumeConflict}
              inlineTarget={isSplitLayout ? asideBody : null}
            />

            <Suspense fallback={null}>
              {isTickerModalOpen && (
                <TickerModal
                  onDelete={deleteTicker}
                  onClose={closeTickerModal}
                  onHelpExpectedTotalReturn={openHelpExpectedTotalReturn}
                  onSave={saveTicker}
                />
              )}

              <HelpModal
                onBackdropClick={handleBackdropClick}
                onClose={closeHelp}
              />
            </Suspense>
          </MainContent>

          {/* `<main>` 밖에 둔다 — `<footer>`는 main/section/article의 자손이면 contentinfo 랜드마크가 되지 않는다. */}
          <MarketDataAsOf />

          {/* 리뷰어·사용자가 URL만 방문해도 콘텐츠 유형·비영리·비자문을 바로 알도록 상시 노출하는 고지.
            ModelChangeNotice(임시·접힘·닫힘)와 달리 상호작용 없이 항상 보인다.
            2026-07-31: 구 로컬 `LandingDisclaimer` → 전 화면 공용 `PageFooter` 로 수렴(문구 동일).
            `MarketDataAsOf` 도 `<footer>` 라 랜드마크가 겹치므로 접근명으로 구분한다. */}
          <PageFooter aria-label="사이트 고지" />
        </FeatureLayout>
      </PageFooterSlotProvider>
    </>
  );
}

const MainView = memo(MainViewComponent);

export default MainView;
