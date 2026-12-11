import { useMemo } from 'react';
import { Repeat } from 'lucide-react';
import { PageHero } from '@/components/common';
import { TickerPageShell } from '@/pages/Ticker/components';
import { useDocumentMeta } from '@/pages/Ticker/hooks';
import { DIVIDEND_MONTHLY_PAY_PATH } from '@/shared/constants/routes';
import { MONTHLY_PAY_GUIDE_COPY, buildMonthlyPayGuide, kstCalendarDate } from '@/shared/lib/dividendDates';
import { DatesFaq, DatesTable, Empty, Note, RelatedDates, Section, SectionHead, Stack } from '../components';

const copy = MONTHLY_PAY_GUIDE_COPY;

/**
 * 월배당 ETF 지급일(`/dividend/monthly`, 2026-12-11) — 매달 배당하는 종목마다 가장 가까운 배당 한 건.
 * 크롤러 HTML 은 `server/handlers/DividendDatesHtml` 이 같은 모델·문구로 요청 시점에 그린다.
 */
export default function MonthlyPayPage() {
  const guide = useMemo(() => buildMonthlyPayGuide(kstCalendarDate()), []);
  useDocumentMeta({ title: copy.title(guide), description: copy.description(guide), pathname: DIVIDEND_MONTHLY_PAY_PATH });

  return (
    <TickerPageShell>
      <Stack>
        <PageHero title={copy.heroTitle} titleAs="h1" lede={copy.lede(guide)} icon={<Repeat aria-hidden />} />
        {guide.sections.map((section) => {
          const headingId = `monthly-pay-${section.key}`;
          return (
            <Section key={section.key} aria-labelledby={headingId}>
              <SectionHead id={headingId}>{copy.sectionTitle(section.key)}</SectionHead>
              <Note>{copy.sectionNote(section.key)}</Note>
              {section.rows.length > 0 ? (
                <DatesTable caption={copy.tableCaption(section.key, guide)} rows={section.rows} />
              ) : (
                <Empty>{copy.empty(section.key)}</Empty>
              )}
            </Section>
          );
        })}
        <DatesFaq id="monthly-pay-faq" title={copy.faqTitle} items={copy.faq} />
        <Note>{copy.note(guide.generatedAt)}</Note>
        <RelatedDates currentPath={DIVIDEND_MONTHLY_PAY_PATH} />
      </Stack>
    </TickerPageShell>
  );
}
