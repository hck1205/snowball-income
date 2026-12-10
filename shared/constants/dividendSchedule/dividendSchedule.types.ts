/** 한 번의 배당 공시 — 나스닥 배당 캘린더 한 행(날짜는 미국 날짜 `YYYY-MM-DD`). */
export type DividendScheduleEvent = {
  readonly ticker: string;
  readonly exDate: string;
  /** 지급일. 공시에 없으면 null. */
  readonly payDate: string | null;
  /** 주당 배당금(USD). */
  readonly amount: number;
  /** 공시일. 없으면 null. */
  readonly announcedDate: string | null;
};

export type DividendScheduleSnapshot = {
  /** 수집한 날(KST). 빈 스냅샷이면 null. */
  readonly generatedAt: string | null;
  /** 물어본 배당락일 구간 — 이 밖은 "없음"이 아니라 "안 물어봤다"이다. */
  readonly rangeStart: string | null;
  readonly rangeEnd: string | null;
  readonly dividends: readonly DividendScheduleEvent[];
};
