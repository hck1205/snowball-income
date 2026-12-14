/**
 * 배당 날짜 지면(배당락일 · 월배당) 화면 전용 문구(2026-12-14 개편 신설). 제목·설명·표·FAQ 의 정본은 그대로
 * `shared/lib/dividendDates`(크롤러 HTML 과 같은 문장)이고, 여기에는 개편으로 생긴 화면 장치의 문구만 둔다.
 */
export const DIVIDEND_DATES_UI_COPY = {
  /** 맨 위 요약 카드 — 절마다 공시가 몇 건인지. 누르면 그 절로 내려간다. */
  summaryAriaLabel: '한눈에 보기',
  summaryCount: (count: number) => `${count.toLocaleString('ko-KR')}건`,
  summaryEmpty: '아직 없음',
  summaryJump: '표로 이동',
  relatedTitle: '관련 일정',
  relatedAriaLabel: '관련 일정'
} as const;
