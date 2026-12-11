import { Navigate, Link, useParams } from 'react-router-dom';
import { Scale } from 'lucide-react';
import { DataTable, PageHero } from '@/components/common';
import { TickerPageShell } from '@/pages/Ticker/components';
import { useDocumentMeta } from '@/pages/Ticker/hooks';
import { TICKER_VERSUS_PATH_PREFIX } from '@/shared/constants/routes';
import { findListingVersusPage, type VersusColumn, type VersusRow } from '@/shared/lib/listingVersus';
import { Answer, Links, Note, Paragraph, Question, Section, SectionHead, Stack } from './TickerVersusPage.styled';

const columnHeader = (column: VersusColumn): string => column.name;

/**
 * 미국 상장 vs 국내 상장 비교(`/ticker/compare/:pair`, 2026-12-11). 모델·문구 정본은 `shared/lib/listingVersus` 이고,
 * 크롤러 HTML 은 `server/handlers/ListingVersusHtml` 이 같은 모델로 그린다. 모르는 쌍은 자유 비교 화면으로 보낸다.
 */
export default function TickerVersusPage() {
  const { pair = '' } = useParams();
  const page = findListingVersusPage(pair);
  useDocumentMeta(
    page
      ? { title: page.metaTitle, description: page.metaDescription, pathname: page.path }
      : { title: '종목 비교', description: '', pathname: TICKER_VERSUS_PATH_PREFIX }
  );
  if (page === null) return <Navigate to={TICKER_VERSUS_PATH_PREFIX} replace />;

  const [us, kr] = page.columns;
  const columns = [
    { key: 'label', header: '항목', render: (row: VersusRow) => row.label },
    { key: 'us', header: columnHeader(us), render: (row: VersusRow) => row.us },
    { key: 'kr', header: columnHeader(kr), render: (row: VersusRow) => row.kr }
  ];
  const textSection = (id: string, heading: string, items: readonly string[]) => (
    <Section aria-labelledby={id}>
      <SectionHead id={id}>{heading}</SectionHead>
      {items.map((text) => (
        <Paragraph key={text}>{text}</Paragraph>
      ))}
    </Section>
  );

  return (
    <TickerPageShell>
      <Stack>
        <PageHero title={page.heroTitle} titleAs="h1" lede={page.lede} icon={<Scale aria-hidden />} />
        <DataTable caption={page.tableCaption} columns={columns} rows={[...page.rows]} />
        {textSection('versus-same', page.sameHeading, page.same)}
        {textSection('versus-tax', page.taxHeading, page.tax)}
        {textSection('versus-choose', page.chooseHeading, page.choose)}
        <Section aria-labelledby="versus-faq">
          <SectionHead id="versus-faq">{page.faqTitle}</SectionHead>
          {page.faq.map((item) => (
            <div key={item.question}>
              <Question>{item.question}</Question>
              <Answer>{item.answer}</Answer>
            </div>
          ))}
        </Section>
        <Note>{page.note}</Note>
        <nav aria-label="관련 페이지">
          <Links>
            {page.columns.map((column) =>
              column.href === null ? null : (
                <li key={column.ticker}>
                  <Link to={column.href}>{column.name} 소개</Link>
                </li>
              )
            )}
            {page.others.map((other) => (
              <li key={other.href}>
                <Link to={other.href}>{other.label}</Link>
              </li>
            ))}
            <li>
              <Link to="/ticker/category/korea-listed">국내 상장 배당 ETF 모음</Link>
            </li>
          </Links>
        </nav>
      </Stack>
    </TickerPageShell>
  );
}
