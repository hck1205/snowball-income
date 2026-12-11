import { Link } from 'react-router-dom';
import { DataTable } from '@/components/common';
import { DIVIDEND_EX_DATES_PATH, DIVIDEND_MONTHLY_PAY_PATH } from '@/shared/constants/routes';
import { TICKER_DIVIDEND_EVENTS_COPY, TICKER_PAY_COPY, isMonthlyPayer, type TickerDividendEventView, type TickerPayRow } from '@/shared/lib/tickerPayDates';
import {
  AnswerHeading,
  AnswerLead,
  AnswerLeadItem,
  AnswerLeadLabel,
  AnswerLeadValue,
  AnswerNote,
  AnswerSection
} from './TickerPaySchedule.styled';
import type { TickerPayScheduleProps } from './TickerPaySchedule.types';

const copy = TICKER_PAY_COPY;
const eventsCopy = TICKER_DIVIDEND_EVENTS_COPY;

/** 화면에 펼칠 최대 줄 — 매월 지급 종목은 카드 12장이 이어져 너무 길다. 다가오는 몇 번만 보인다(서버 HTML 은 전부). */
const VISIBLE_ROWS = 4;

const visibleRows = (rows: readonly TickerPayRow[], nextLabel: string | undefined): TickerPayRow[] => {
  if (rows.length <= VISIBLE_ROWS) return [...rows];
  const start = Math.max(0, rows.findIndex((row) => row.payLabel === nextLabel));
  return Array.from({ length: 3 }, (_, offset) => rows[(start + offset) % rows.length]!);
};

/**
 * "{티커} 배당일" 답 상자(2026-11-12) — 다음 지급 예상, 지급 주기, 월별 예상 지급일·배당락일.
 * 숫자는 `buildTickerPaySchedule`(서버 HTML 과 같은 함수)에서 온다. 근거 등급(실제 지급일 / 배당락일 추정)을
 * 아래 주석 문장이 그대로 밝힌다 — 추정을 사실처럼 보이지 않게.
 */
const TickerPaySchedule = ({ schedule, events }: TickerPayScheduleProps) => {
  const announced = events?.next ?? null;
  const eventRows = events ? [...events.tableRows] : [];
  return (
    <AnswerSection id="pay-schedule" aria-labelledby="pay-schedule-heading">
      <AnswerHeading id="pay-schedule-heading">{copy.heading(schedule.ticker)}</AnswerHeading>
      <AnswerLead>
        {announced ? (
          <AnswerLeadItem>
            <AnswerLeadLabel>{eventsCopy.nextLabel(announced)}</AnswerLeadLabel>
            <AnswerLeadValue>{eventsCopy.nextValue(announced)}</AnswerLeadValue>
          </AnswerLeadItem>
        ) : null}
        <AnswerLeadItem>
          <AnswerLeadLabel>{copy.nextLabel}</AnswerLeadLabel>
          <AnswerLeadValue>{schedule.next ? `${schedule.next.year}년 ${schedule.next.label}` : '—'}</AnswerLeadValue>
        </AnswerLeadItem>
        <AnswerLeadItem>
          <AnswerLeadLabel>{copy.cadenceLabel}</AnswerLeadLabel>
          <AnswerLeadValue>{schedule.cadenceLabel}</AnswerLeadValue>
        </AnswerLeadItem>
      </AnswerLead>
      {eventRows.length > 0 ? (
        <DataTable<TickerDividendEventView>
          caption={eventsCopy.tableCaption(schedule.ticker)}
          rows={eventRows}
          columns={[
            {
              key: 'ex',
              header: eventsCopy.tableHead[0],
              render: (row) => row.exLabel
            },
            {
              key: 'pay',
              header: eventsCopy.tableHead[1],
              render: (row) => row.payLabel
            },
            {
              key: 'amount',
              header: eventsCopy.tableHead[2],
              render: (row) => row.amountLabel
            },
            {
              key: 'status',
              header: eventsCopy.tableHead[3],
              render: (row) => eventsCopy.statusLabel(row)
            }
          ]}
        />
      ) : null}
      {eventRows.length > 0 ? (
        <AnswerNote>
          {eventsCopy.note(events?.generatedAt ?? null, schedule.ticker)} <Link to={DIVIDEND_EX_DATES_PATH}>{eventsCopy.allExDatesLink}</Link>
          {isMonthlyPayer(schedule.ticker) ? (
            <>
              {' · '}
              <Link to={DIVIDEND_MONTHLY_PAY_PATH}>{eventsCopy.monthlyPayLink}</Link>
            </>
          ) : null}
        </AnswerNote>
      ) : null}
      {schedule.source === 'pay' ? (
        <DataTable<TickerPayRow>
          rows={visibleRows(schedule.rows, schedule.next?.label)}
          columns={[
            {
              key: 'month',
              header: copy.tableHead[0],
              render: (row) => `${row.month}월`
            },
            {
              key: 'pay',
              header: copy.tableHead[1],
              render: (row) => row.payLabel
            },
            {
              key: 'ex',
              header: copy.tableHead[2],
              render: (row) => row.exLabel ?? '—'
            }
          ]}
        />
      ) : null}
      <AnswerNote>{copy.sourceNote(schedule)}</AnswerNote>
      <AnswerNote>{copy.exNote}</AnswerNote>
    </AnswerSection>
  );
};

export default TickerPaySchedule;
