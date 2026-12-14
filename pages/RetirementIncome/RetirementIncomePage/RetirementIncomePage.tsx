import { Fragment, useId, useMemo, useState } from 'react';
import { CalendarClock, Hourglass, SlidersHorizontal, Sunset } from 'lucide-react';
import { Button, IconTile, InputField, PageHero, StickySummaryBar } from '@/components/common';
import { TickerPageShell } from '@/pages/Ticker/components';
import { useDocumentMeta } from '@/pages/Ticker/hooks';
import { RETIREMENT_INCOME_PATH } from '@/shared/constants/routes';
import { calculateRetirementIncome } from '@/shared/lib/retirementIncome';
import { manInputToWon } from '@/shared/utils';
import { IncomeStagesPanel, RetirementHealthPanel, buildStageView, stageScale } from '../components';
import { RETIREMENT_INCOME_COPY } from '../copy';
import {
  ConditionCard,
  ConditionGrid,
  ConditionHead,
  ConditionTitle,
  DetailArea,
  Footnotes,
  GroupTitle,
  KpiArea,
  KpiCard,
  KpiGap,
  KpiGrid,
  KpiHead,
  KpiLabel,
  KpiValue,
  PageColumn,
  RetireAside,
  RetireSplit
} from './RetirementIncomePage.styled';
import {
  DEFAULT_RETIREMENT_FORM,
  taxCalculatorHref,
  toRetirementInput,
  type RetirementFieldGroup,
  type RetirementForm
} from './RetirementIncomePage.utils';

const copy = RETIREMENT_INCOME_COPY;
const { inputs, units, sections } = copy;

/** 입력 네 묶음 — 묶음 제목이 두 열을 가로지르고, 칸은 공용 InputField 다. 순서가 곧 화면 순서다. */
const FIELD_GROUPS: readonly RetirementFieldGroup[] = [
  {
    title: sections.plan,
    fields: [
      { key: 'retireAge', label: inputs.retireAge, unit: units.age, min: 0 },
      { key: 'target', label: inputs.targetMonthly, unit: units.man, min: 0 }
    ]
  },
  {
    title: sections.nps,
    fields: [
      { key: 'npsMonthly', label: inputs.npsMonthly, unit: units.man, hint: inputs.npsMonthlyHint, min: 0 },
      { key: 'npsAge', label: inputs.npsStartAge, unit: units.age, hint: inputs.npsStartAgeHint, min: 60 }
    ]
  },
  {
    title: sections.account,
    fields: [
      { key: 'balance', label: inputs.accountBalance, unit: units.man, min: 0 },
      { key: 'accountAge', label: inputs.accountStartAge, unit: units.age, hint: inputs.accountStartAgeHint, min: 55 },
      { key: 'accountYears', label: inputs.accountYears, unit: units.years, min: 1 },
      { key: 'accountReturn', label: inputs.accountReturn, unit: units.percent, min: 0 }
    ]
  },
  {
    title: sections.dividend,
    fields: [{ key: 'dividend', label: inputs.dividendMonthly, unit: units.man, hint: inputs.dividendMonthlyHint, min: 0 }]
  }
];

/**
 * 은퇴 후 월 소득 계산기(`/retirement/income`, 2026-11-13) — 40~50대의 질문 "은퇴하면 매달 얼마가 들어오나".
 * 계산은 전부 `calculateRetirementIncome`(순수 함수). 세율·건보 기준은 세금 계산기 정본과 같은 상수다.
 * 이 파일은 조건(하나의 form 상태)과 조립만 갖는다 — 구간 차트·건강보험은 `../components`.
 */
export default function RetirementIncomePage() {
  useDocumentMeta({ title: copy.meta.title, description: copy.meta.description, pathname: RETIREMENT_INCOME_PATH });

  const [form, setForm] = useState<RetirementForm>(DEFAULT_RETIREMENT_FORM);
  const result = useMemo(() => calculateRetirementIncome(toRetirementInput(form)), [form]);

  /*
   * 핵심 숫자(2026-12-14 개편) — 은퇴 직후 구간과 마지막 구간. 표시 문장은 아래 구간 목록과 **같은 함수**
   * (`buildStageView`)에서 받는다 — 카드가 따로 계산하면 목록과 갈라질 자리가 생긴다.
   */
  const target = manInputToWon(form.target);
  const scale = stageScale(result.stages, target);
  const hasIncome = result.stages.some((stage) => stage.total > 0);
  const firstStage = hasIncome && result.stages[0] ? buildStageView(result.stages[0], scale, target) : null;
  const lastRaw = result.stages.length > 1 ? result.stages[result.stages.length - 1] : undefined;
  const lastStage = hasIncome && lastRaw ? buildStageView(lastRaw, scale, target) : null;

  const conditionsId = useId();
  const goToConditions = () => {
    const panel = document.getElementById(conditionsId);
    if (!panel) return;
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    panel.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
  };

  return (
    <TickerPageShell>
      <PageColumn>
        <PageHero title={copy.heroTitle} titleAs="h1" lede={copy.lede} icon={<Sunset aria-hidden />} />

        <RetireSplit>
          {firstStage ? (
            <KpiArea>
              <KpiGrid role="group" aria-label={copy.kpi.ariaLabel}>
                <KpiCard>
                  <KpiHead>
                    <IconTile tone="brand" size="sm">
                      <Hourglass />
                    </IconTile>
                    <KpiLabel>{copy.kpi.first(firstStage.range)}</KpiLabel>
                  </KpiHead>
                  <KpiValue>{firstStage.total}</KpiValue>
                  {firstStage.gap ? <KpiGap $tone={firstStage.gap.tone}>{firstStage.gap.label}</KpiGap> : null}
                </KpiCard>
                {lastStage ? (
                  <KpiCard>
                    <KpiHead>
                      <IconTile tone="accent" size="sm">
                        <CalendarClock />
                      </IconTile>
                      <KpiLabel>{copy.kpi.last(lastStage.range)}</KpiLabel>
                    </KpiHead>
                    <KpiValue>{lastStage.total}</KpiValue>
                    {lastStage.gap ? <KpiGap $tone={lastStage.gap.tone}>{lastStage.gap.label}</KpiGap> : null}
                  </KpiCard>
                ) : null}
              </KpiGrid>
            </KpiArea>
          ) : null}

          <RetireAside>
            <ConditionCard id={conditionsId} onSubmit={(event) => event.preventDefault()} aria-label="은퇴 소득 조건">
              <ConditionHead>
                <IconTile tone="brand" size="sm">
                  <SlidersHorizontal />
                </IconTile>
                <ConditionTitle>{copy.conditionsTitle}</ConditionTitle>
              </ConditionHead>
              <ConditionGrid>
                {FIELD_GROUPS.map((group) => (
                  <Fragment key={group.title}>
                    <GroupTitle>{group.title}</GroupTitle>
                    {group.fields.map((field) => (
                      <InputField
                        key={field.key}
                        label={field.label}
                        type="number"
                        min={field.min}
                        value={form[field.key]}
                        suffix={field.unit}
                        hint={field.hint}
                        onChange={(event) => {
                          const value = event.target.value;
                          setForm((prev) => ({ ...prev, [field.key]: value }));
                        }}
                      />
                    ))}
                  </Fragment>
                ))}
              </ConditionGrid>
            </ConditionCard>
          </RetireAside>

          <DetailArea>
            <IncomeStagesPanel result={result} target={target} />

            {result.health ? <RetirementHealthPanel health={result.health} taxHref={taxCalculatorHref(form)} /> : null}

            <Footnotes>
              {copy.assumptions.map((line) => (
                <li key={line}>{line}</li>
              ))}
              <li>{copy.disclaimer}</li>
            </Footnotes>
          </DetailArea>
        </RetireSplit>

        {firstStage ? (
          <StickySummaryBar
            ariaLabel={copy.summaryBar.ariaLabel}
            label={copy.summaryBar.label(firstStage.range)}
            value={firstStage.total}
            hint={firstStage.gap?.label}
            action={
              <Button type="button" variant="primary" size="sm" aria-controls={conditionsId} onClick={goToConditions}>
                {copy.summaryBar.action}
              </Button>
            }
          />
        ) : null}
      </PageColumn>
    </TickerPageShell>
  );
}
