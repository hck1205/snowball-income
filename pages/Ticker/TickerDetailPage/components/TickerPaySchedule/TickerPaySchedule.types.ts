import type { TickerDividendEvents, TickerPaySchedule } from '@/shared/lib/tickerPayDates';

export type TickerPayScheduleProps = {
  readonly schedule: TickerPaySchedule;
  /** 발표된 배당(나스닥 공시). 없으면 null — 월 추정만 보인다. */
  readonly events: TickerDividendEvents | null;
};
