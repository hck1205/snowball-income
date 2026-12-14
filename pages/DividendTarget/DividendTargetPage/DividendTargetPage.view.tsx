import { Info, Lightbulb, TriangleAlert } from 'lucide-react';
import { Button, IconTile, StickySummaryBar } from '@/components/common';
import { ICON } from '@/shared/styles';
import { RequirementBreakdown, TargetAmountPicker, TickerRequirementGrid } from '../components';
import { DIVIDEND_TARGET_COPY } from '../copy';
import { TARGET_PICKER_ID, formatKoreanWon, formatManWon } from '../utils';
import type { DividendTargetViewProps } from './DividendTargetPage.types';
import {
  AssumptionBlock,
  AssumptionItem,
  AssumptionList,
  AssumptionTitle,
  FinalBody,
  FinalButton,
  FinalCard,
  FinalText,
  FinalTitle,
  NotAdvice,
  NotesCard,
  NotesTitle,
  PageStack,
  TaxNotice,
  TaxNoticeBody,
  TaxNoticeText,
  TaxNoticeTitle
} from './DividendTargetPage.styled';

const COPY = DIVIDEND_TARGET_COPY;
/* 크기·굵기는 공용 ICON 계단에서 — 굵기를 빠뜨리면 lucide 기본값 2 로 그려진다(iconConsistency 가드). */
const GLYPH_PROPS = { size: ICON.lg, strokeWidth: ICON.stroke, 'aria-hidden': true, focusable: false } as const;

export default function DividendTargetView({
  model,
  monthlyMan,
  selected,
  inflationRate,
  onMonthlyChange,
  onSelectTicker,
  onInflationChange,
  onSimulate
}: DividendTargetViewProps) {
  const preTax = selected.requirement?.annualPreTax ?? null;
  const warn = model.exceedsFinancialIncomeThreshold;

  return (
    <PageStack>
      <TargetAmountPicker monthlyMan={monthlyMan} onChange={onMonthlyChange} />

      <RequirementBreakdown
        item={selected}
        asOf={model.asOf}
        inflationRate={inflationRate}
        onInflationChange={onInflationChange}
        onSimulate={(ticker) => onSimulate(ticker, 'detail')}
      />

      <NotesCard aria-labelledby="dividend-target-notes-title">
        <NotesTitle id="dividend-target-notes-title">
          <IconTile tone="accent" size="sm">
            <Lightbulb />
          </IconTile>
          {COPY.notes.title}
        </NotesTitle>
        <TaxNotice $warn={warn}>
          {warn ? <TriangleAlert {...GLYPH_PROPS} /> : <Info {...GLYPH_PROPS} />}
          <TaxNoticeBody>
            <TaxNoticeTitle>{COPY.notes.financialIncomeTitle}</TaxNoticeTitle>
            <TaxNoticeText>
              {warn && preTax !== null ? COPY.notes.financialIncome(formatKoreanWon(preTax)) : COPY.notes.financialIncomeUnder}
            </TaxNoticeText>
          </TaxNoticeBody>
        </TaxNotice>
        <AssumptionBlock>
          <AssumptionTitle>{COPY.notes.assumptionsTitle}</AssumptionTitle>
          <AssumptionList>
            {COPY.notes.assumptions.map((assumption) => (
              <AssumptionItem key={assumption.label}>
                <dt>{assumption.label}</dt>
                <dd>{assumption.value}</dd>
              </AssumptionItem>
            ))}
          </AssumptionList>
        </AssumptionBlock>
      </NotesCard>

      <TickerRequirementGrid
        categories={model.categories}
        selectedTicker={selected.ticker}
        monthlyAfterTax={model.monthlyAfterTax}
        onSelect={onSelectTicker}
      />

      <FinalCard>
        <FinalText>
          <FinalTitle>{COPY.finalCta.title}</FinalTitle>
          <FinalBody>{COPY.finalCta.body}</FinalBody>
        </FinalText>
        <FinalButton type="button" onClick={() => onSimulate(selected.ticker, 'final')}>
          {COPY.finalCta.action}
        </FinalButton>
      </FinalCard>

      <NotAdvice>{COPY.notes.notAdvice}</NotAdvice>

      {/*
        모바일·태블릿 하단 고정 요약 바(2026-12-14 개편) — 비교 카드 열두 장을 내려 보는 동안에도 지금 고른 종목의
        답(필요 원금)이 엄지 자리에 남는다. 숫자는 모델 그대로이고, "금액 바꾸기"는 위 금액 칩으로 돌아간다.
      */}
      {selected.requirement ? (
        <StickySummaryBar
          ariaLabel={COPY.summaryBar.ariaLabel}
          label={COPY.summaryBar.label(selected.ticker, formatManWon(monthlyMan))}
          value={formatKoreanWon(selected.requirement.requiredPrincipal)}
          action={
            <Button
              type="button"
              variant="primary"
              size="sm"
              aria-controls={TARGET_PICKER_ID}
              onClick={() => document.getElementById(TARGET_PICKER_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            >
              {COPY.summaryBar.action}
            </Button>
          }
        />
      ) : null}
    </PageStack>
  );
}
