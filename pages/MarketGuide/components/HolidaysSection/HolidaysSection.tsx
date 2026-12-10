import { useMemo } from 'react';
import { Sun } from 'lucide-react';
import { PageHero } from '@/components/common';
import { toCalendarDate } from '@/shared/constants/marketCalendar';
import { buildHolidayGuide, buildHolidaySummary } from '@/shared/lib/marketGuide';
import { MARKET_GUIDE_COPY } from '../../copy';
import { DateBadge } from '../DateBadge';
import { Badge, Footnotes, List, Note, Row, RowMain, RowSide, RowSub, RowTitle, Section, SectionHead, SideValue } from '../GuideList';
import { buildHolidayRowViews } from './HolidaysSection.utils';

const copy = MARKET_GUIDE_COPY.holidays;

export type HolidaysSectionProps = {
  readonly year: number;
  readonly today: Date;
};

/** `/market/us-holidays/:year` — 그 해의 휴장일 · 조기 폐장일 · 주말과 이어지는 연휴 · 서머타임별 정규장 한국시각. */
export default function HolidaysSection({ year, today }: HolidaysSectionProps) {
  const rows = useMemo(() => buildHolidayRowViews(buildHolidayGuide(year), toCalendarDate(today)), [year, today]);
  const summary = useMemo(() => buildHolidaySummary(year), [year]);
  const standardSession = summary.sessionChanges.find((row) => row.kind === 'dstEnd')?.sessionKst ?? '';
  return (
    <>
      <PageHero
        title={copy.heroTitle(year)}
        titleAs="h1"
        lede={copy.lede(year, summary.holidayCount, summary.earlyCloseCount)}
        icon={<Sun aria-hidden />}
      />
      <List aria-label={copy.tableCaption(year)}>
        {rows.map((row) => (
          <Row key={row.key} state={row.state}>
            <DateBadge date={row.date} />
            <RowMain>
              <RowTitle>{row.title}</RowTitle>
              <RowSub>{row.sub}</RowSub>
            </RowMain>
            <RowSide>
              {row.state === 'next' ? <Badge tone="brand">다음 휴장</Badge> : null}
              {row.kind === 'holiday' ? <Badge tone="warn">종일 휴장</Badge> : <Badge tone="alt">조기 폐장</Badge>}
            </RowSide>
          </Row>
        ))}
      </List>
      {summary.longWeekends.length > 0 ? (
        <Section aria-labelledby="holiday-long-weekends">
          <SectionHead id="holiday-long-weekends">{copy.longWeekends.title(year)}</SectionHead>
          <Note>{copy.longWeekends.lede(summary.longWeekends.length)}</Note>
          <List>
            {summary.longWeekends.map((row) => (
              <Row key={row.date}>
                <DateBadge date={row.date} />
                <RowMain>
                  <RowTitle>{row.name}</RowTitle>
                  <RowSub>{row.rangeLabel}</RowSub>
                </RowMain>
                <RowSide>
                  <Badge tone="brand">{copy.longWeekends.badge}</Badge>
                </RowSide>
              </Row>
            ))}
          </List>
        </Section>
      ) : null}
      <Section aria-labelledby="holiday-session">
        <SectionHead id="holiday-session">{copy.session.title(year)}</SectionHead>
        <List>
          {summary.sessionChanges.map((row) => (
            <Row key={row.kind}>
              <DateBadge date={row.date} />
              <RowMain>
                <RowTitle>{copy.session.kind[row.kind]}</RowTitle>
                <RowSub>{copy.session.sub(row.dateLabel)}</RowSub>
              </RowMain>
              <RowSide>
                <SideValue>{row.sessionKst}</SideValue>
              </RowSide>
            </Row>
          ))}
        </List>
        <Note>{copy.session.note(standardSession)}</Note>
      </Section>
      <Footnotes>
        <Note>{copy.source}</Note>
      </Footnotes>
    </>
  );
}
