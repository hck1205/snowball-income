import { useMemo } from 'react';
import { CalendarCheck } from 'lucide-react';
import { PageHero } from '@/components/common';
import { TickerPageShell } from '@/pages/Ticker/components';
import { useDocumentMeta } from '@/pages/Ticker/hooks';
import { DIVIDEND_EX_DATES_PATH } from '@/shared/constants/routes';
import { EX_DATE_GUIDE_COPY, buildExDateGuide, kstCalendarDate } from '@/shared/lib/dividendDates';
import { DatesFaq, DatesTable, Empty, Note, RelatedDates, Section, SectionHead, Stack } from '../components';

const copy = EX_DATE_GUIDE_COPY;

/**
 * 이번 달 배당락일(`/dividend/ex-dates`, 2026-12-11) — 소개 페이지가 있는 종목의 배당 공시를 날짜순으로.
 * 크롤러 HTML 은 `server/handlers/DividendDatesHtml` 이 같은 모델·문구로 요청 시점에 그린다.
 */
export default function ExDatesPage() {
  const guide = useMemo(() => buildExDateGuide(kstCalendarDate()), []);
  useDocumentMeta({ title: copy.title(guide), description: copy.description(guide), pathname: DIVIDEND_EX_DATES_PATH });

  return (
    <TickerPageShell>
      <Stack>
        <PageHero title={copy.heroTitle(guide)} titleAs="h1" lede={copy.lede(guide)} icon={<CalendarCheck aria-hidden />} />
        {guide.sections.map((section) => {
          const title = copy.sectionTitle(section.key, guide);
          const headingId = `ex-dates-${section.key}`;
          return (
            <Section key={section.key} aria-labelledby={headingId}>
              <SectionHead id={headingId}>{title}</SectionHead>
              {section.rows.length > 0 ? <DatesTable caption={title} rows={section.rows} mergeDates /> : <Empty>{copy.empty(section.key)}</Empty>}
            </Section>
          );
        })}
        <DatesFaq id="ex-dates-faq" title={copy.faqTitle} items={copy.faq} />
        <Note>{copy.note(guide.generatedAt)}</Note>
        <RelatedDates currentPath={DIVIDEND_EX_DATES_PATH} />
      </Stack>
    </TickerPageShell>
  );
}
