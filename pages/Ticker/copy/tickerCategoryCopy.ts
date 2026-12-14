/**
 * `/ticker/category/:id` 화면 전용 문구(2026-12-14 UI 개편에서 신설).
 *
 * ⚠ 묶음의 제목·설명·주의 문장은 여기 두지 않는다 — 크롤러 HTML 과 함께 읽는 정본은
 *   `shared/constants/tickers` 의 `TICKER_CATEGORY_META` 다. 이 파일은 화면에만 서는 길잡이 문구다.
 */
export const TICKER_CATEGORY_PAGE_COPY = {
  breadcrumbLabel: '위치',
  breadcrumbHub: '티커 전체',
  ctaDescription: '시뮬레이터에서 종목을 담고 월 적립금과 기간을 내 조건으로 바꿔 배당 재투자 결과를 계산합니다.'
} as const;
