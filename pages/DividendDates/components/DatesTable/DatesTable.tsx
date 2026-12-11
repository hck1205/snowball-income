import { Link } from 'react-router-dom';
import { DataTable } from '@/components/common';
import { EX_DATE_GUIDE_COPY, type ExDateRow } from '@/shared/lib/dividendDates';

export type DatesTableProps = {
  readonly caption: string;
  readonly rows: readonly ExDateRow[];
  /** 같은 배당락일을 한 칸으로 합칠지 — 날짜순 목록(배당락일 지면)에서만 켠다. */
  readonly mergeDates?: boolean;
};

const [exHead, tickerHead, amountHead, payHead, statusHead] = EX_DATE_GUIDE_COPY.tableHead;

/** 배당 공시 표 — 배당락일 · 종목(소개 페이지 링크) · 주당 배당금 · 지급일 · 구분. 크롤러 HTML 과 같은 열. */
export default function DatesTable({ caption, rows, mergeDates = false }: DatesTableProps) {
  const columns = [
    {
      key: 'exDate',
      header: exHead,
      render: (row: ExDateRow) => row.view.exLabel,
      ...(mergeDates ? { mergeKey: (row: ExDateRow) => row.view.exDate } : {})
    },
    { key: 'ticker', header: tickerHead, render: (row: ExDateRow) => <Link to={row.path}>{EX_DATE_GUIDE_COPY.tickerLabel(row)}</Link> },
    { key: 'amount', header: amountHead, render: (row: ExDateRow) => row.view.amountLabel },
    { key: 'pay', header: payHead, render: (row: ExDateRow) => row.view.payLabel },
    { key: 'status', header: statusHead, render: (row: ExDateRow) => row.statusLabel }
  ];
  return <DataTable caption={caption} columns={columns} rows={[...rows]} />;
}
