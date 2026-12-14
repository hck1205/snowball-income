import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeftRight, BarChart3, FileText, Landmark, ScanSearch, Users } from 'lucide-react';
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
  SummaryGrid,
  TickerSelectorBar,
  TickerSelectorCheckbox
} from '@/components/common';
import { useCompareSelection } from '@/pages/Ticker/hooks';
import type { CompareSelection } from '@/pages/Ticker/hooks';
import type { IconTileTone } from '@/components/common';
import { ICON } from '@/shared/styles';
import { TICKER_PAGE_INDEX } from '@/shared/constants/tickerPages';
import type {
  CongressMemberRow,
  CongressRecentTrade,
  CongressTickerRow
} from '@/shared/constants/congressTrades';
import { CONGRESS_COPY } from '../copy';
import { TICKER_ROWS, formatDistrict, formatTradeDate, formatUsdRange, sortTickersBy } from '../utils';
import type { CongressTickerAxis } from '../utils';
import type { CongressViewProps } from './CongressPage.types';
import { AxisButton, AxisLabel, AxisRow, Block, BlockCard, KoreaBody, KoreaLink, MoreButton } from './styled';
import {
  ActionBadge,
  District,
  NameCell,
  NameStack,
  PersonName,
  Num,
  OwnerTag,
  Ticker,
  TickerChip,
  TickerChips,
  TickerLink,
  Wrapped
} from './styled';

const copy = CONGRESS_COPY;

/**
 * 우리 앱에 소개 페이지가 **있는** 종목만 링크한다.
 *
 * 🔴 1,184종이 나오는 자료에 `/ticker/{소문자}` 를 무조건 붙이면 대부분이 죽은 링크가 된다
 * (그 라우트는 콘텐츠가 없으면 허브로 되돌린다 — 사용자에게는 "눌렀더니 딴 데로 갔다"이다).
 * ⚠ 키를 넓은 `string` 으로 못 박는다 — 인덱스가 `as const` 라 `symbol` 이 리터럴 유니온이고,
 *   그대로 두면 공시에서 온 임의의 티커로는 **조회조차** 못 한다.
 */
const SLUG_BY_SYMBOL = new Map<string, string>(
  TICKER_PAGE_INDEX.map((entry) => [entry.symbol, entry.slug])
);

const TickerCell = ({ ticker }: { ticker: string }) => {
  const slug = SLUG_BY_SYMBOL.get(ticker);
  return slug ? <TickerLink to={`/ticker/${slug}`}>{ticker}</TickerLink> : <Ticker>{ticker}</Ticker>;
};

/** 최근 거래 표가 처음에 보여 주는 줄 수(2026-12-14). 나머지는 "모두 보기"로 그 자리에서 펼친다. */
const RECENT_PREVIEW_ROWS = 10;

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

const countLabel = (value: number) => `${value}${copy.tickers.unitCount}`;

/**
 * 종목 표의 열. **선택 상태를 받아야 하므로 상수가 아니라 함수다**(체크박스가 현재 선택을 그린다).
 *
 * 🔴 비교 담기 열은 **이 표에만** 붙인다. 최근 거래 표에도 종목이 나오지만 그쪽은 비교 가능한
 * 종목이 30건 중 7건뿐이라(2026-08-13 실측), 붙이면 대부분이 꺼진 체크박스가 되어 표가 고장 난
 * 것처럼 보인다. 이 표는 상위 20종 중 18종이 비교 가능하다.
 */
const buildTickerColumns = (selection: CompareSelection) => [
  {
    key: 'compare',
    header: copy.tickers.columnCompare,
    render: (row: CongressTickerRow) => (
      <TickerSelectorCheckbox
        ticker={row.ticker}
        checked={selection.isSelected(row.ticker)}
        disabled={selection.isDisabled(row.ticker)}
        disabledReason={copy.tickers.compareUnavailable}
        onToggle={selection.toggle}
      />
    )
  },
  {
    key: 'ticker',
    header: copy.tickers.columnTicker,
    render: (row: CongressTickerRow) => <TickerCell ticker={row.ticker} />
  },
  {
    key: 'name',
    header: copy.tickers.columnName,
    /* 발행사 이름은 길다("Meta Platforms, Inc. - Class A Common Stock") — 잘렸을 때만 전체를 띄운다. */
    render: (row: CongressTickerRow) => (
      <OverflowTooltip text={row.name}>
        <Wrapped />
      </OverflowTooltip>
    )
  },
  { key: 'buys', header: copy.tickers.columnBuys, render: (row: CongressTickerRow) => <Num>{countLabel(row.buys)}</Num> },
  { key: 'sells', header: copy.tickers.columnSells, render: (row: CongressTickerRow) => <Num>{countLabel(row.sells)}</Num> },
  {
    key: 'members',
    header: copy.tickers.columnMembers,
    render: (row: CongressTickerRow) => <Num>{`${row.memberCount}${copy.tickers.unitMember}`}</Num>
  },
  {
    key: 'amount',
    header: copy.tickers.columnAmount,
    render: (row: CongressTickerRow) => <Num>{formatUsdRange(row.minUsd, row.maxUsd)}</Num>
  }
];

const MEMBER_COLUMNS = [
  {
    key: 'name',
    header: copy.members.columnName,
    /* 🔴 이름은 한 줄로 두고 넘치면 말줄임 + 툴팁 — 카드 모드에서 라벨과 겹치던 자리다. */
    render: (row: CongressMemberRow) => (
      /* 이름 + 지역구는 세로로 쌓되 **한 상자**다 — 형제로 두면 카드 모드에서 그리드 아이템이 셋이 된다. */
      <NameStack>
        <OverflowTooltip text={row.name}>
          <PersonName />
        </OverflowTooltip>
        <District>{formatDistrict(row.stateDistrict)}</District>
      </NameStack>
    )
  },
  { key: 'buys', header: copy.members.columnBuys, render: (row: CongressMemberRow) => <Num>{countLabel(row.buys)}</Num> },
  { key: 'sells', header: copy.members.columnSells, render: (row: CongressMemberRow) => <Num>{countLabel(row.sells)}</Num> },
  {
    key: 'amount',
    header: copy.tickers.columnAmount,
    render: (row: CongressMemberRow) => <Num>{formatUsdRange(row.minUsd, row.maxUsd)}</Num>
  },
  {
    key: 'topTickers',
    header: copy.members.columnTopTickers,
    render: (row: CongressMemberRow) => (
      <TickerChips>
        {row.topTickers.map((ticker) => (
          <TickerChip key={ticker}>{ticker}</TickerChip>
        ))}
      </TickerChips>
    )
  }
];

const RECENT_COLUMNS = [
  {
    key: 'date',
    header: copy.recent.columnDate,
    render: (row: CongressRecentTrade) => formatTradeDate(row.date),
    /*
     * 🔴 **같은 날짜는 한 칸으로 합친다**(2026-08-06 사용자 지시 — 증시 캘린더와 같은 처방).
     * 한 의원이 하루에 여러 종목을 신고하는 일이 흔해서(실측: 최근 120건 중 7/31 다섯 줄·7/30 여섯 줄)
     * 합치기 전에는 같은 날짜가 대여섯 줄씩 반복돼 "며칠에 무슨 일이 있었나"를 눈으로 셀 수 없었다.
     * ⚠ 이 병합은 **행이 날짜순일 때만** 옳다. 스냅샷의 recent 는 거래일 내림차순으로 생성된다
     *   (실측 확인) — 정렬을 흐트러뜨리면 같은 날짜가 표에 여러 덩어리로 나뉜다.
     */
    mergeKey: (row: CongressRecentTrade) => row.date
  },
  {
    key: 'member',
    header: copy.recent.columnMember,
    /* 최근 거래도 같은 규율 — 이름은 한 줄, 넘치면 말줄임 + 툴팁. */
    render: (row: CongressRecentTrade) => (
      /* 🔴 한 상자로 묶는다 — 형제로 두면 카드 모드(2열 그리드)에서 명의 태그가 다음 줄로 밀린다. */
      <NameCell>
        <OverflowTooltip text={row.member}>
          <PersonName />
        </OverflowTooltip>
        {row.owner ? <OwnerTag>{copy.owner[row.owner]}</OwnerTag> : null}
      </NameCell>
    )
  },
  {
    key: 'ticker',
    header: copy.recent.columnTicker,
    render: (row: CongressRecentTrade) => <TickerCell ticker={row.ticker} />
  },
  {
    key: 'action',
    header: copy.recent.columnAction,
    render: (row: CongressRecentTrade) => <ActionBadge $action={row.action}>{copy.action[row.action]}</ActionBadge>
  },
  { key: 'amount', header: copy.recent.columnAmount, render: (row: CongressRecentTrade) => <Num>{row.amount}</Num> }
];

/**
 * `/portfolio/congress` 의 뷰. 상태가 없다 — 커밋된 스냅샷을 그대로 그린다.
 *
 * 🔴 섹션 순서가 이 화면의 주장이다: **범위 → 한계 → 종목 → 의원 → 최근 → 한국 → 출처.**
 * 한계를 표 뒤로 미루면 아무도 안 읽는다. 숫자를 보기 전에 "이 숫자가 무엇인지"를 먼저 읽게 둔다.
 */
export default function CongressView({ viewModel }: CongressViewProps) {
  const { snapshot, members, recent } = viewModel;
  const { coverage, window } = snapshot;
  const windowLabel = `${window.start} ~ ${window.end}`;

  /*
   * 🔴 종목 표의 축(거래 건수 ↔ 신고 금액). 기본은 건수다 — 이 화면은 "무엇이 자주 오르내렸나"를
   * 먼저 말하는 화면이고, 금액은 구간이라 정확도가 한 단계 낮다.
   * ⚠ 정렬은 **스냅샷 전체**에서 한 뒤 잘라 낸다. 잘라 놓고 정렬하면 "금액 상위"가 사실은
   *   "건수 상위 20 안에서의 금액 상위"가 된다.
   */
  const [axis, setAxis] = useState<CongressTickerAxis>('count');
  const tickers = useMemo(() => sortTickersBy(snapshot.topTickers, axis, TICKER_ROWS), [snapshot, axis]);

  /*
   * 종목 비교로 보내는 연결(기획서 연결①). `from='congress'` 는 **측정용**이다 — 여섯 유입 화면 중
   * 어디가 비교로 가장 많이 보내는지 모르면 다음에 어디를 손볼지 정할 수 없다.
   */
  const compare = useCompareSelection('congress');
  const tickerColumns = useMemo(() => buildTickerColumns(compare), [compare]);

  const [showAllRecent, setShowAllRecent] = useState(false);
  const visibleRecent = showAllRecent ? recent : recent.slice(0, RECENT_PREVIEW_ROWS);

  return (
    <>
      <PageHero
        icon={<Landmark size={ICON.lg} strokeWidth={1.8} aria-hidden focusable={false} />}
        title={copy.hero.title}
        titleAs="h1"
        lede={copy.hero.lede}
        notice={copy.hero.notice}
        meta={`${copy.summary.windowLabel} ${windowLabel}`}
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
              label={copy.summary.filings}
              value={`${coverage.filingsRead.toLocaleString('ko-KR')}${copy.summary.filingsUnit}`}
              emphasis="hero"
              hint={copy.summary.scannedNote(coverage.filingsScanned)}
            />
            <StatTile
              label={copy.summary.transactions}
              value={`${coverage.equityTransactions.toLocaleString('ko-KR')}${copy.summary.transactionsUnit}`}
              emphasis="lead"
            />
            <StatTile
              label={copy.summary.members}
              value={`${coverage.members.toLocaleString('ko-KR')}${copy.summary.membersUnit}`}
              emphasis="lead"
            />
            <StatTile
              label={copy.summary.tickers}
              value={`${coverage.tickers.toLocaleString('ko-KR')}${copy.summary.tickersUnit}`}
              emphasis="lead"
            />
          </SummaryGrid>
        </Block>

        {/* 🔴 표보다 **먼저** 온다. 숫자를 읽기 전에 그 숫자가 무엇인지 알아야 한다. */}
        <NoteList title={copy.limits.heading} items={copy.limits.items} />

        <Block>
          {blockHead(
            copy.tickers.heading,
            <BarChart3 {...HEAD_GLYPH} />,
            'accent',
            axis === 'amount' ? copy.tickers.subtitleByAmount : copy.tickers.subtitle
          )}
          <SectionMeta>{`${tickers.length}종 · ${windowLabel}`}</SectionMeta>
          <AxisRow>
            <AxisLabel>{copy.tickers.axisLabel}</AxisLabel>
            <AxisButton
              type="button"
              $active={axis === 'count'}
              aria-pressed={axis === 'count'}
              onClick={() => setAxis('count')}
            >
              {copy.tickers.axisCount}
            </AxisButton>
            <AxisButton
              type="button"
              $active={axis === 'amount'}
              aria-pressed={axis === 'amount'}
              onClick={() => setAxis('amount')}
            >
              {copy.tickers.axisAmount}
            </AxisButton>
          </AxisRow>
          <BlockCard>
            <DataTable columns={tickerColumns} rows={[...tickers]} />
          </BlockCard>
        </Block>

        <Block>
          {blockHead(copy.members.heading, <Users {...HEAD_GLYPH} />, 'identity', copy.members.subtitle)}
          <BlockCard>
            <DataTable columns={MEMBER_COLUMNS} rows={[...members]} />
          </BlockCard>
        </Block>

        <Block>
          {blockHead(copy.recent.heading, <ArrowLeftRight {...HEAD_GLYPH} />, 'accentAlt', copy.recent.subtitle)}
          <BlockCard>
            <DataTable columns={RECENT_COLUMNS} rows={[...visibleRecent]} />
            {recent.length > RECENT_PREVIEW_ROWS ? (
              <MoreButton type="button" aria-expanded={showAllRecent} onClick={() => setShowAllRecent((prev) => !prev)}>
                {showAllRecent ? copy.recent.showLess : copy.recent.showAll(recent.length)}
              </MoreButton>
            ) : null}
          </BlockCard>
        </Block>

        <NoteList
          tone="brand"
          title={copy.korea.heading}
          lead={<KoreaBody>{copy.korea.body}</KoreaBody>}
          items={[]}
          footer={<KoreaLink to={copy.korea.linkTo}>{copy.korea.linkLabel}</KoreaLink>}
        />

        <Block>
          {blockHead(copy.source.heading, <FileText {...HEAD_GLYPH} />, 'neutral')}
          <BlockCard>
            <SectionMeta>
              <span>{`${copy.source.asOf} ${snapshot.generatedAt}`}</span>
              <span>{`${copy.source.windowLabel} ${windowLabel}`}</span>
              <SectionLink href={snapshot.sourceUrl} target="_blank" rel="noreferrer noopener">
                {copy.source.linkLabel}
              </SectionLink>
            </SectionMeta>
          </BlockCard>
        </Block>
      </SectionStack>

      {/*
        🔴 `SectionStack` **밖**이다. 이 바는 `position: fixed` 라 조상이 스태킹 컨텍스트나
           레이아웃 컨테인먼트를 만들면 화면 하단이 아니라 그 상자 안에 갇힌다
           (`shared/styles/tokens.ts` 의 컨테이너 쿼리 주석 참고).
        ⚠ 선택이 비면 컴포넌트가 스스로 `null` 을 낸다 — 여기서 조건을 또 쓰지 않는다.
      */}
      <TickerSelectorBar
        selected={compare.selected}
        max={compare.max}
        min={compare.min}
        href={compare.href}
        onRemove={compare.remove}
        onClear={compare.clear}
      />
    </>
  );
}
