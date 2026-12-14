import { Navigate, useParams } from 'react-router-dom';
import { ArrowRight, Globe2, HelpCircle, Landmark, Layers, ListChecks, Receipt, Scale, UserCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconTile, PageHero } from '@/components/common';
import type { IconTileTone } from '@/components/common';
import { TickerPageShell } from '@/pages/Ticker/components';
import { TICKER_VERSUS_COPY } from '@/pages/Ticker/copy';
import { useDocumentMeta } from '@/pages/Ticker/hooks';
import { TICKER_VERSUS_PATH_PREFIX } from '@/shared/constants/routes';
import { findListingVersusPage, type VersusColumn, type VersusRow } from '@/shared/lib/listingVersus';
import { ICON } from '@/shared/styles';
import {
  Answer,
  CompareTable,
  FaqItem,
  FaqList,
  LinkCard,
  Links,
  LinksTitle,
  Note,
  Panel,
  PanelHead,
  PanelTitle,
  Paragraph,
  Question,
  Stack,
  SummaryCard,
  SummaryFact,
  SummaryFacts,
  SummaryGrid,
  SummaryHead,
  SummaryIdentity,
  SummaryLink,
  SummaryName,
  SummarySide
} from './TickerVersusPage.styled';

const copy = TICKER_VERSUS_COPY;

const iconOf = (Icon: typeof Scale) => <Icon size={ICON.md} strokeWidth={ICON.stroke} />;

/** 카드 머리 — 아이콘 타일은 장식이고, 제목 글자가 정보를 진다. */
function PanelHeader({ id, title, icon, tone }: { id: string; title: string; icon: ReactNode; tone: IconTileTone }) {
  return (
    <PanelHead>
      <IconTile tone={tone} size="sm">
        {icon}
      </IconTile>
      <PanelTitle id={id}>{title}</PanelTitle>
    </PanelHead>
  );
}

/**
 * 미국 상장 vs 국내 상장 비교(`/ticker/compare/:pair`, 2026-12-11). 모델·문구 정본은 `shared/lib/listingVersus` 이고,
 * 크롤러 HTML 은 `server/handlers/ListingVersusHtml` 이 같은 모델로 그린다. 모르는 쌍은 자유 비교 화면으로 보낸다.
 *
 * 2026-12-14 개편: 맨 위에 두 상품의 핵심 숫자(표의 같은 행)를 요약 카드로 올리고, 표·절·FAQ·링크를 각자 카드로 나눴다.
 * 요약 카드의 숫자는 **표의 행을 그대로 다시 읽은 것**이다 — 새로 계산하거나 지어낸 값이 없다.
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
  const keyRows = copy.summary.keyRowLabels
    .map((label) => page.rows.find((row) => row.label === label))
    .filter((row): row is VersusRow => row !== undefined);

  const summaryCard = (column: VersusColumn, side: 'us' | 'kr') => (
    <SummaryCard key={column.ticker}>
      <SummaryHead>
        <IconTile tone={side === 'us' ? 'brand' : 'accent'}>{iconOf(side === 'us' ? Globe2 : Landmark)}</IconTile>
        <SummaryIdentity>
          <SummarySide>{copy.summary.sideLabel[side]}</SummarySide>
          <SummaryName>{column.name}</SummaryName>
        </SummaryIdentity>
      </SummaryHead>
      {keyRows.length > 0 ? (
        <SummaryFacts>
          {keyRows.map((row) => (
            <SummaryFact key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row[side]}</dd>
            </SummaryFact>
          ))}
        </SummaryFacts>
      ) : null}
      {column.href === null ? null : (
        <SummaryLink to={column.href} aria-label={copy.summary.detailAria(column.name)}>
          {copy.summary.detailLink}
          <ArrowRight size={ICON.sm} strokeWidth={ICON.stroke} aria-hidden />
        </SummaryLink>
      )}
    </SummaryCard>
  );

  const textSection = (id: string, heading: string, items: readonly string[], icon: ReactNode, tone: IconTileTone) => (
    <Panel aria-labelledby={id}>
      <PanelHeader id={id} title={heading} icon={icon} tone={tone} />
      {items.map((text) => (
        <Paragraph key={text}>{text}</Paragraph>
      ))}
    </Panel>
  );

  const relatedLinks = [
    ...page.columns
      .filter((column) => column.href !== null)
      .map((column) => ({ href: column.href as string, label: copy.links.detail(column.name) })),
    ...page.others,
    { href: '/ticker/category/korea-listed', label: copy.links.koreaListed }
  ];

  return (
    <TickerPageShell>
      <Stack>
        <PageHero title={page.heroTitle} titleAs="h1" lede={page.lede} icon={<Scale aria-hidden />} />

        <SummaryGrid role="group" aria-label={copy.summary.ariaLabel}>
          {summaryCard(us, 'us')}
          {summaryCard(kr, 'kr')}
        </SummaryGrid>

        <Panel aria-labelledby="versus-table">
          <PanelHeader id="versus-table" title={page.tableCaption} icon={iconOf(ListChecks)} tone="brand" />
          <CompareTable aria-labelledby="versus-table">
            <thead>
              <tr>
                <th scope="col">항목</th>
                <th scope="col">{us.name}</th>
                <th scope="col">{kr.name}</th>
              </tr>
            </thead>
            <tbody>
              {page.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td data-label={us.name}>{row.us}</td>
                  <td data-label={kr.name}>{row.kr}</td>
                </tr>
              ))}
            </tbody>
          </CompareTable>
        </Panel>

        {textSection('versus-same', page.sameHeading, page.same, iconOf(Layers), 'accentAlt')}
        {textSection('versus-tax', page.taxHeading, page.tax, iconOf(Receipt), 'accent')}
        {textSection('versus-choose', page.chooseHeading, page.choose, iconOf(UserCheck), 'identity')}

        <Panel aria-labelledby="versus-faq">
          <PanelHeader id="versus-faq" title={page.faqTitle} icon={iconOf(HelpCircle)} tone="neutral" />
          <FaqList>
            {page.faq.map((item) => (
              <FaqItem key={item.question}>
                <Question>{item.question}</Question>
                <Answer>{item.answer}</Answer>
              </FaqItem>
            ))}
          </FaqList>
        </Panel>

        <Note>{page.note}</Note>

        <nav aria-labelledby="versus-links">
          <LinksTitle id="versus-links">{copy.links.title}</LinksTitle>
          <Links>
            {relatedLinks.map((link) => (
              <li key={link.href}>
                <LinkCard to={link.href}>
                  <span>{link.label}</span>
                  <ArrowRight size={ICON.md} strokeWidth={ICON.stroke} aria-hidden />
                </LinkCard>
              </li>
            ))}
          </Links>
        </nav>
      </Stack>
    </TickerPageShell>
  );
}
