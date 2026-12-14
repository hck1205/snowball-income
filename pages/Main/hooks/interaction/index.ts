/** 캡처 **마커 상수와 대기 유틸**만 — html2canvas 는 이 모듈 안에서 동적 import 라 안전하다. */
export * from './htmlCapture';
export * from './useLongPress';
export * from './useTrailingCall';
export * from './useShareFlow';
/**
 * `pdfReportPipeline`·`resultCapturePipeline`은 **일부러 re-export하지 않는다** — jspdf·html2canvas·echarts를
 * 끌고 오므로 배럴이 정적으로 참조하면 초기 번들에 딸려 들어간다.
 * `usePdfReport`·`useResultCapture`가 `await import()`로만 부른다(실패 사유 어휘만 정적으로 공유).
 */
export * from './usePdfReport';
export * from './resultCaptureError';
export * from './useResultCapture';
/* 구 `useStickyHeroAction`(스크롤 시 "투자 설정" 버튼을 헤더 아래에 고정)은 2026-12-14 개편에서 지웠다 —
   PC 는 조건 패널이 왼쪽에 상시 서고, 모바일은 하단 요약 바의 "조건 바꾸기"가 엄지 자리에서 그 역할을 맡는다. */
export * from './usePublishBottomBarHeight';
export * from './useSplitLayout';
