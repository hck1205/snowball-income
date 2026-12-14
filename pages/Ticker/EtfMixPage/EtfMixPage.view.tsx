import { Layers } from 'lucide-react';
import { Button, PageFooter, PageHero, StickySummaryBar } from '@/components/common';
import { assignSeries } from '@/shared/lib/tickerSeries';
import { ETF_MIX_COPY } from '../copy';
import { formatPercent } from '../utils';
import { OverlapBasket, OverlapMatrix, OverlapPicker, OverlapSimulate, OverlapStocks, OverlapVerdict } from './components';
import { PickerColumn, ResultColumn, Stack, Workbench } from './styled';
import type { EtfMixViewProps } from './EtfMixPage.types';

const copy = ETF_MIX_COPY;

/** 결과 칸 id — 하단 요약 바의 "결과 보기"가 스크롤할 목적지. */
const RESULT_ID = 'etf-mix-result';

const scrollToResult = () => {
  const target = document.getElementById(RESULT_ID);
  if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/**
 * `/ticker/overlap` 의 뷰 — 섹션을 **배치만** 한다. 각 섹션의 그림은 `components/` 에 있다.
 *
 * 🔴 종목 색은 여기서 **한 번** 정해 모든 섹션에 내려준다(`assignSeries`). 섹션마다 정하면 같은 ETF 가
 *    바구니·매트릭스·종목 행에서 서로 다른 색이 되어 색이 길찾기 단서 구실을 못 한다.
 */
export default function EtfMixView({
  viewModel,
  onQueryChange,
  onSubmitQuery,
  onToggleOnlyWithHoldings,
  onAdd,
  onRemove,
  onWeightChange,
  onEqualize,
  onSimulate
}: EtfMixViewProps) {
  const {
    listStatus,
    query,
    candidates,
    isSearching,
    onlyWithHoldings,
    slots,
    isAtLimit,
    isEqualWeight,
    analysis,
    analyzedCount,
    change,
    asOfItems,
    simulation
  } = viewModel;

  const seriesByTicker = assignSeries(slots.map((slot) => slot.ticker));
  const seriesOf = (ticker: string): string => seriesByTicker.get(ticker) ?? 'transparent';
  const analyzedTickers = slots.filter((slot) => slot.status === 'ready').map((slot) => slot.ticker);

  return (
    <Stack>
      <PageHero
        icon={<Layers size={20} strokeWidth={1.8} aria-hidden focusable={false} />}
        title={copy.hero.title}
        titleAs="h1"
        lede={copy.hero.lede}
        mascot="/images/hippo/hippo_analyzing.png"
      />

      <Workbench>
        <PickerColumn>
          <OverlapPicker
            listStatus={listStatus}
            query={query}
            candidates={candidates}
            isSearching={isSearching}
            onlyWithHoldings={onlyWithHoldings}
            isAtLimit={isAtLimit}
            seriesOf={seriesOf}
            onQueryChange={onQueryChange}
            onSubmitQuery={onSubmitQuery}
            onToggleOnlyWithHoldings={onToggleOnlyWithHoldings}
            onAdd={onAdd}
            onRemove={onRemove}
          />
        </PickerColumn>
        <ResultColumn id={RESULT_ID}>
          <OverlapBasket
            slots={slots}
            seriesOf={seriesOf}
            isEqualWeight={isEqualWeight}
            onRemove={onRemove}
            onWeightChange={onWeightChange}
            onEqualize={onEqualize}
          />
          <OverlapVerdict analysis={analysis} analyzedCount={analyzedCount} change={change} />
          <OverlapSimulate
            basketSize={slots.length}
            canSimulate={simulation.canSimulate}
            excluded={simulation.excluded}
            onSimulate={onSimulate}
          />
        </ResultColumn>
      </Workbench>

      <OverlapMatrix tickers={analyzedTickers} pairs={analysis.pairs} seriesOf={seriesOf} />
      <OverlapStocks stocks={analysis.stocks} tickers={analyzedTickers} seriesOf={seriesOf} />

      <PageFooter
        notesTitle={copy.footnote.title}
        notes={[
          copy.footnote.source,
          ...(asOfItems.length > 0 ? [copy.footnote.asOf(asOfItems.join(' · '))] : []),
          copy.footnote.truncated,
          copy.footnote.disclaimer
        ]}
      />

      {/*
        좁은 폭(980px 이하)에서는 고르기가 위, 결과가 아래라 담는 동안 중복률이 화면 밖에 있다.
        결론 카드와 **같은 값**(analysis.overlapRate)을 바에 올려 담을 때마다 바로 보이게 한다. PC 는 2단이라 그리지 않는다.
      */}
      <StickySummaryBar
        ariaLabel={copy.summaryBar.ariaLabel}
        label={copy.verdict.eyebrow}
        value={`${formatPercent(analysis.overlapRate)}${copy.verdict.unit}`}
        hint={`${copy.basket.title} ${copy.basket.count(slots.length)}`}
        action={
          <Button variant="primary" size="sm" onClick={scrollToResult}>
            {copy.summaryBar.action}
          </Button>
        }
      />
    </Stack>
  );
}
