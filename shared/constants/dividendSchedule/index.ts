import generated from './dividendSchedule.generated.json';
import type { DividendScheduleSnapshot } from './dividendSchedule.types';

export * from './dividendSchedule.types';

/**
 * 종목별 **발표된** 배당 일정(2026-12-11) — "SCHD 배당락일" 검색의 답이 되는 실제 날짜와 금액.
 *
 * 시장 데이터 스냅샷(`marketData`)은 지급 **월**만 안다(385종 중 252종은 배당락일로 추정한 월뿐).
 * 이 파일은 나스닥 배당 캘린더에서 소개 페이지가 있는 종목의 배당락일 · 지급일 · 주당 금액을 담는다.
 * `npm run market:calendar` 가 주 1회 함께 만든다(`refresh-market-calendar.yml`).
 *
 * ⚠ 별도 파일인 이유: `marketData` 는 프리셋을 거쳐 **메인 번들**에 실린다. 이 자료를 쓰는 곳은 종목
 *   소개 화면(지연 로딩)과 서버 HTML 뿐이다 — 거기에 붙이면 첫 화면이 쓰지도 않는 바이트를 받는다.
 */
export const DIVIDEND_SCHEDULE = generated as DividendScheduleSnapshot;
