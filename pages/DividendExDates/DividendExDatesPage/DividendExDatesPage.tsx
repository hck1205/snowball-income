import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck } from 'lucide-react';
import { DataTable, PageHero } from '@/components/common';
import { TickerPageShell } from '@/pages/Ticker/components';
import { useDocumentMeta } from '@/pages/Ticker/hooks';
import { DIVIDEND_EX_DATES_PATH, MARKET_WEEK_GUIDE_PATH } from '@/shared/constants/routes';
import { EX_DATE_GUIDE_COPY, buildExDateGuide, type ExDateRow } from '@/shared/lib/dividendExDates';
import { Empty, Note, Related, Section, SectionHead, Stack } from './DividendExDatesPage.styled';

const copy = EX_DATE_GUIDE_COPY;
const [exHead, tickerHead, amountHead, payHead, statusHead] = copy.tableHead;

const COLUMNS = [
  { key: 'exDate', header: exHead, render: (row: ExDateRow) => row.view.exLabel, mergeKey: (row: ExDateRow) => row.view.exDate },
  { key: 'ticker', header: tickerHead, render: (row: ExDateRow) => <Link to={row.path}>{copy.tickerLabel(row)}</Link> },
  { key: 'amount', header: amountHead, render: (row: ExDateRow) => row.view.amountLabel },
  { key: 'pay', header: payHead, render: (row: ExDateRow) => row.view.payLabel },
  { key: 'status', header: statusHead, render: (row: ExDateRow) => row.statusLabel }
];

/**
 * 이번 달 배당락일(`/dividend/ex-dates`, 2026-12-11) — 소개 페이지가 있는 종목의 배당 공시를 날짜순으로.
 * 모델·문구는 `shared/lib/dividendExDates` 한 곳이고, 크롤러 본문(`tools/seo`)도 같은 함수를 쓴다.
 */
export default function DividendExDatesPage() {
  const guide = useMemo(() => buildExDateGuide(new Date()), []);
  useDocumentMeta({ title: copy.title(guide), description: copy.description(guide), pathname: DIVIDEND_EX_DATES_PATH });

  return (
    <TickerPageShell>
      <Stack>
        <PageHero title={copy.heroTitle(guide)} titleAs="h1" lede={copy.lede(guide)} icon={<CalendarCheck aria-hidden />} />
        {guide.sections.map((section) => {
          const headingId = `ex-dates-${section.key}`;
          return (
            <Section key={section.key} aria-labelledby={headingId}>
              <SectionHead id={headingId}>{copy.sectionTitle(section.key, guide)}</SectionHead>
              {section.rows.length > 0 ? (
                <DataTable caption={copy.sectionTitle(section.key, guide)} columns={COLUMNS} rows={[...section.rows]} />
              ) : (
                <Empty>{copy.empty(section.key)}</Empty>
              )}
            </Section>
          );
        })}
        <Note>{copy.note(guide.generatedAt)}</Note>
        <Related aria-label="관련 일정">
          <Link to="/dividend/calendar">내 종목 배당 캘린더</Link>
          <Link to={MARKET_WEEK_GUIDE_PATH}>이번 주 미국 증시 일정</Link>
          <Link to="/market/us-calendar">미국 증시 캘린더</Link>
        </Related>
      </Stack>
    </TickerPageShell>
  );
}
