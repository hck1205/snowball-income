import { useState } from 'react';
import type { ReactNode } from 'react';
import { BarChart3, FileText, Landmark, ScanSearch, Users } from 'lucide-react';
import {
  DataTable,
  IconTile,
  NoteList,
  OverflowTooltip,
  PageHero,
  SectionHeader,
  SectionLink,
  SectionMeta,
  SectionStack,
  StatTile,
  SummaryGrid
} from '@/components/common';
import type { IconTileTone } from '@/components/common';
import { ICON } from '@/shared/styles';
import { TICKER_PAGE_INDEX } from '@/shared/constants/tickerPages';
import { formatShares } from '@/shared/constants/koreaAssemblyStocks';
import type { KoreaIssuerRow, KoreaMemberRow } from '@/shared/constants/koreaAssemblyStocks';
import { KOREA_ASSEMBLY_COPY } from '../copy';
import { formatKoreanDate, formatMemberSample } from '../utils';
import type { KoreaAssemblyViewProps } from './KoreaAssemblyPage.types';
import {
  Block,
  BlockCard,
  BridgeBody,
  BridgeLink,
  Issuer,
  IssuerCellRoot,
  IssuerLink,
  MemberSample,
  MoreButton,
  Num,
  PersonName,
  Position,
  RelationTag,
  TagRow,
  TickerBadge
} from './styled';

const copy = KOREA_ASSEMBLY_COPY;

/**
 * 우리 앱에 소개 페이지가 **있는** 종목만 링크한다(미국 화면과 같은 규칙).
 *
 * 🔴 656종이 나오는 자료라 무조건 `/ticker/…` 를 붙이면 대부분이 죽은 링크가 된다.
 * ⚠ 한국 종목은 애초에 `ticker` 가 `null` 이라 여기 걸리지 않는다 — 이 앱은 미국 종목만 다룬다.
 */
/** 두 표가 처음에 보여 주는 줄 수(2026-12-14). 나머지는 "모두 보기"로 그 자리에서 펼친다. */
const PREVIEW_ROWS = 10;

const HEAD_GLYPH = { size: ICON.sm, strokeWidth: ICON.stroke } as const;

/** 섹션 머리 — 아이콘 타일(장식) + 제목(h2) + 한 줄 설명. */
const blockHead = (title: string, icon: ReactNode, tone: IconTileTone, subtitle?: string) => (
  <SectionHeader
    title={title}
    description={subtitle}
    icon={
      <IconTile tone={tone} size="sm">
        {icon}
      </IconTile>
    }
  />
);

const SLUG_BY_SYMBOL = new Map<string, string>(
  TICKER_PAGE_INDEX.map((entry) => [entry.symbol, entry.slug])
);

const IssuerCell = ({ row }: { row: KoreaIssuerRow }) => {
  const slug = row.ticker ? SLUG_BY_SYMBOL.get(row.ticker) : undefined;
  return (
    <IssuerCellRoot>
      {slug ? <IssuerLink to={`/ticker/${slug}`}>{row.issuer}</IssuerLink> : <Issuer>{row.issuer}</Issuer>}
      {row.ticker ? <TickerBadge>{row.ticker}</TickerBadge> : null}
    </IssuerCellRoot>
  );
};

const ISSUER_COLUMNS = [
  { key: 'issuer', header: copy.issuers.columnIssuer, render: (row: KoreaIssuerRow) => <IssuerCell row={row} /> },
  {
    key: 'members',
    header: copy.issuers.columnMembers,
    render: (row: KoreaIssuerRow) => <Num>{`${row.memberCount}${copy.issuers.unitMember}`}</Num>
  },
  {
    key: 'shares',
    header: copy.issuers.columnShares,
    render: (row: KoreaIssuerRow) => <Num>{formatShares(row.shares)}</Num>
  },
  {
    key: 'who',
    header: copy.issuers.columnWho,
    render: (row: KoreaIssuerRow) => {
      /* 이름이 여섯까지 붙어 두 줄을 넘기기 쉽다 — 잘렸을 때만 전체를 띄운다. */
      const text = formatMemberSample(row.members, row.memberCount);
      return (
        <OverflowTooltip text={text}>
          <MemberSample />
        </OverflowTooltip>
      );
    }
  }
];

const MEMBER_COLUMNS = [
  {
    key: 'name',
    header: copy.members.columnName,
    /* 🔴 이름은 한 줄 + 말줄임 + 툴팁 — 카드 모드에서 라벨과 겹치던 자리다(국회 화면과 같은 처방). */
    render: (row: KoreaMemberRow) => (
      <>
        <OverflowTooltip text={row.name}>
          <PersonName />
        </OverflowTooltip>
        {/* 의장·부의장만 직위를 덧붙인다 — 일반 의원에게 "국회의원"을 또 쓰면 잡음이다. */}
        {row.position === '국회의원' ? null : <Position>{row.position}</Position>}
      </>
    )
  },
  {
    key: 'count',
    header: copy.members.columnCount,
    render: (row: KoreaMemberRow) => <Num>{`${row.issuerCount}${copy.members.unitIssuer}`}</Num>
  },
  {
    key: 'relations',
    header: copy.members.columnRelations,
    render: (row: KoreaMemberRow) => (
      <TagRow>
        {row.relations.map((relation) => (
          <RelationTag key={relation}>{relation}</RelationTag>
        ))}
      </TagRow>
    )
  },
  {
    key: 'topIssuers',
    header: copy.members.columnTopIssuers,
    render: (row: KoreaMemberRow) => (
      <OverflowTooltip text={row.topIssuers.join(', ')}>
        <MemberSample />
      </OverflowTooltip>
    )
  }
];

/**
 * `/portfolio/korea-assembly` 의 뷰. 상태가 없다 — 커밋된 스냅샷을 그대로 그린다.
 *
 * 🔴 섹션 순서가 이 화면의 주장이다: **범위 → 한계 → 종목 → 의원 → 미국 → 출처.**
 * 미국 화면과 같은 순서다. 한계를 표 뒤로 미루면 아무도 안 읽는다.
 */
export default function KoreaAssemblyView({ viewModel }: KoreaAssemblyViewProps) {
  const { snapshot, issuers, members, excludedStaff } = viewModel;
  const { coverage } = snapshot;
  const asOfLabel = formatKoreanDate(snapshot.asOfDate);
  const [showAllIssuers, setShowAllIssuers] = useState(false);
  const [showAllMembers, setShowAllMembers] = useState(false);
  const visibleIssuers = showAllIssuers ? issuers : issuers.slice(0, PREVIEW_ROWS);
  const visibleMembers = showAllMembers ? members : members.slice(0, PREVIEW_ROWS);

  return (
    <>
      <PageHero
        icon={<Landmark size={ICON.lg} strokeWidth={1.8} aria-hidden focusable={false} />}
        title={copy.hero.title}
        titleAs="h1"
        lede={copy.hero.lede}
        notice={copy.hero.notice}
        meta={`${copy.summary.asOfLabel} ${asOfLabel}`}
      />

      <SectionStack>
        <Block>
          {blockHead(copy.summary.heading, <ScanSearch {...HEAD_GLYPH} />, 'brand')}
          <SummaryGrid>
            {/*
              🔴 **국민연금 "이 분기 요약"과 같은 위계**다(2026-08-09 사용자 요청).
                 종전에는 넷 다 `default` 라 값이 작고 우측정렬이어서, 카드가 아니라 표의 한 줄처럼
                 읽혔다 — 이 구획은 화면에 들어와 **가장 먼저 보는 숫자**인데 위계가 없었다.
              ⚠ 넷을 전부 `hero` 로 올리지 않는다. 좌측 오로라 리본은 화면당 한 군데여야 뜻이 있고,
                넷이 같은 크기가 되면 "이 화면의 주역"이 사라진다. `lead` 는 크기만 따라간다.
            */}
            <StatTile
              label={copy.summary.members}
              value={`${coverage.membersTotal.toLocaleString('ko-KR')}${copy.summary.membersUnit}`}
              emphasis="hero"
              hint={copy.summary.staffNote(excludedStaff)}
            />
            <StatTile
              label={copy.summary.withStocks}
              value={`${coverage.membersWithStocks.toLocaleString('ko-KR')}${copy.summary.withStocksUnit}`}
              emphasis="lead"
            />
            <StatTile
              label={copy.summary.holdings}
              value={`${coverage.holdings.toLocaleString('ko-KR')}${copy.summary.holdingsUnit}`}
              emphasis="lead"
            />
            <StatTile
              label={copy.summary.issuers}
              value={`${coverage.issuers.toLocaleString('ko-KR')}${copy.summary.issuersUnit}`}
              emphasis="lead"
            />
          </SummaryGrid>
        </Block>

        {/* 🔴 표보다 **먼저** 온다. 숫자를 읽기 전에 그 숫자가 무엇인지 알아야 한다. */}
        <NoteList title={copy.limits.heading} items={copy.limits.items} />

        <Block>
          {blockHead(copy.issuers.heading, <BarChart3 {...HEAD_GLYPH} />, 'accent', copy.issuers.subtitle)}
          <SectionMeta>{`${issuers.length}종 · ${copy.summary.asOfLabel} ${asOfLabel}`}</SectionMeta>
          <BlockCard>
            <DataTable columns={ISSUER_COLUMNS} rows={[...visibleIssuers]} />
            {issuers.length > PREVIEW_ROWS ? (
              <MoreButton type="button" aria-expanded={showAllIssuers} onClick={() => setShowAllIssuers((prev) => !prev)}>
                {showAllIssuers ? copy.issuers.showLess : copy.issuers.showAll(issuers.length)}
              </MoreButton>
            ) : null}
          </BlockCard>
        </Block>

        <Block>
          {blockHead(copy.members.heading, <Users {...HEAD_GLYPH} />, 'identity', copy.members.subtitle)}
          <BlockCard>
            <DataTable columns={MEMBER_COLUMNS} rows={[...visibleMembers]} />
            {members.length > PREVIEW_ROWS ? (
              <MoreButton type="button" aria-expanded={showAllMembers} onClick={() => setShowAllMembers((prev) => !prev)}>
                {showAllMembers ? copy.members.showLess : copy.members.showAll(members.length)}
              </MoreButton>
            ) : null}
          </BlockCard>
        </Block>

        <NoteList
          tone="brand"
          title={copy.usa.heading}
          lead={<BridgeBody>{copy.usa.body}</BridgeBody>}
          items={[]}
          footer={<BridgeLink to={copy.usa.linkTo}>{copy.usa.linkLabel}</BridgeLink>}
        />

        <Block>
          {blockHead(copy.source.heading, <FileText {...HEAD_GLYPH} />, 'neutral')}
          <BlockCard>
            <SectionMeta>
              <span>{`${copy.source.issueLabel} ${snapshot.issueTitle}`}</span>
              <span>{`${copy.summary.publishedLabel} ${formatKoreanDate(snapshot.publishedAt)}`}</span>
              <span>{`${copy.source.asOf} ${snapshot.generatedAt}`}</span>
              <span>{copy.source.legal}</span>
              <SectionLink href={snapshot.sourceUrl} target="_blank" rel="noreferrer noopener">
                {copy.source.linkLabel}
              </SectionLink>
            </SectionMeta>
          </BlockCard>
        </Block>
      </SectionStack>
    </>
  );
}
