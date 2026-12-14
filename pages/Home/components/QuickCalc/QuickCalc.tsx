import { useId, useMemo, useState } from 'react';
import { ArrowRight, Info, Minus, Plus } from 'lucide-react';
import { LANDING_ASSET_GOALS, LANDING_DIVIDEND_GOALS, landingGoalPath, type LandingGoal } from '@/shared/constants/landingGoals';
import { ICON } from '@/shared/styles';
import { HOME_COPY } from '../../copy';
import { formatManwon, formatManwonAmount } from '../../utils';
import { buildGoalAssumptions } from '../GoalPicker';
import {
  QUICK_CALC_DEFAULT_GOAL,
  QUICK_CALC_DEFAULT_MONTHLY,
  QUICK_CALC_MONTHLY_MAX,
  QUICK_CALC_MONTHLY_MIN,
  QUICK_CALC_MONTHLY_PRESETS,
  buildQuickCalcResult,
  stepMonthly
} from './QuickCalc.utils';
import {
  AssumptionChip,
  AssumptionChips,
  AssumptionLabel,
  AssumptionNote,
  CalcCard,
  CtaHint,
  CtaLink,
  FieldBlock,
  FieldLabel,
  OptionGrid,
  OptionButton,
  PresetRow,
  ResultBlock,
  ResultDuration,
  ResultDurationSuffix,
  ResultLead,
  ResultStat,
  ResultStatLabel,
  ResultStats,
  ResultStatValue,
  ResultUnreachable,
  StepButton,
  Stepper,
  StepValue
} from './QuickCalc.styled';
import type { QuickCalcProps } from './QuickCalc.types';

const copy = HOME_COPY.quickCalc;

/**
 * 히어로 **바로 계산** — 목표 하나 + 매달 넣을 돈 → 걸리는 기간 · 모이는 자산 · 그때 월 배당.
 *
 * ## 답이 먼저, 입력이 아래
 * 30~40대 사용자는 설명을 읽지 않고 숫자를 먼저 본다(BRIEF §0). 그래서 카드 맨 위가 **가장 큰 숫자**이고
 * 고르는 칸은 그 아래다 — 칩을 누르면 엄지 바로 위에서 답이 바뀐다.
 *
 * ## 🔴 이 카드는 계산 엔진을 부르지 않는다
 * 숫자는 목표 카드와 같은 `shared/lib/goalPlan` 산수다(`QuickCalc.utils` 머리말). 진짜 계산은
 * "시뮬레이터에서 자세히 보기"를 누른 뒤 `/simulator` 가 한다 — 목표 id 를 `?goal=` 로 실어 보낸다.
 *
 * ## 🔴 가정 칩은 이 카드가 소유한다
 * 이 화면의 모든 숫자(히어로 · 목표 카드)가 같은 가정에서 나온다. 가장 큰 숫자 바로 아래에 근거를 둔다 —
 * 숨기거나 접지 마라(근거 없는 숫자는 투자 권유로 읽힌다).
 */
export default function QuickCalc({ onSimulate }: QuickCalcProps) {
  const [goal, setGoal] = useState<LandingGoal>(QUICK_CALC_DEFAULT_GOAL);
  const [monthly, setMonthly] = useState<number>(QUICK_CALC_DEFAULT_MONTHLY);
  const result = useMemo(() => buildQuickCalcResult(goal, monthly), [goal, monthly]);
  const assumptions = useMemo(() => buildGoalAssumptions(), []);

  const goalLabelId = useId();
  const monthlyLabelId = useId();

  const reach = goal.kind === 'asset' ? copy.reach.asset : copy.reach.dividend;

  return (
    <CalcCard>
      {/* 🔴 aria-live: 칩을 누르면 바뀐 답을 화면 낭독기도 듣는다. 결과 블록 하나에만 건다(입력까지 읽히면 소음이다). */}
      <ResultBlock aria-live="polite" data-quick-calc-result>
        <ResultLead>
          {formatManwon(monthly)}
          {copy.leadSuffix} <strong>{goal.label}</strong>
          {reach}
        </ResultLead>
        {result.duration === null ? (
          <ResultUnreachable>{copy.unreachable}</ResultUnreachable>
        ) : (
          <ResultDuration>
            {result.duration}
            <ResultDurationSuffix> {copy.durationSuffix}</ResultDurationSuffix>
          </ResultDuration>
        )}
        <ResultStats>
          <ResultStat>
            <ResultStatLabel>{copy.assetLabel}</ResultStatLabel>
            <ResultStatValue>{result.assetText ?? '-'}</ResultStatValue>
          </ResultStat>
          <ResultStat>
            <ResultStatLabel>{copy.dividendLabel}</ResultStatLabel>
            <ResultStatValue>{result.dividendText ?? '-'}</ResultStatValue>
          </ResultStat>
        </ResultStats>
      </ResultBlock>

      <FieldBlock>
        <FieldLabel id={goalLabelId}>{copy.goalLabel}</FieldLabel>
        {/* 자산 셋이 윗줄, 배당 셋이 아랫줄 — 목표 카드의 두 묶음과 같은 순서다. */}
        <OptionGrid role="group" aria-labelledby={goalLabelId}>
          {[...LANDING_ASSET_GOALS, ...LANDING_DIVIDEND_GOALS].map((option) => (
            <OptionButton
              key={option.id}
              type="button"
              aria-pressed={option.id === goal.id}
              data-quick-calc-goal={option.id}
              onClick={() => setGoal(option)}
            >
              {option.label}
            </OptionButton>
          ))}
        </OptionGrid>
      </FieldBlock>

      <FieldBlock>
        <FieldLabel id={monthlyLabelId}>{copy.monthlyLabel}</FieldLabel>
        <Stepper role="group" aria-labelledby={monthlyLabelId}>
          <StepButton
            type="button"
            aria-label={copy.decrease}
            disabled={monthly <= QUICK_CALC_MONTHLY_MIN}
            onClick={() => setMonthly((value) => stepMonthly(value, -1))}
          >
            <Minus size={ICON.lg} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
          </StepButton>
          <StepValue data-quick-calc-monthly>{formatManwonAmount(monthly)}</StepValue>
          <StepButton
            type="button"
            aria-label={copy.increase}
            disabled={monthly >= QUICK_CALC_MONTHLY_MAX}
            onClick={() => setMonthly((value) => stepMonthly(value, 1))}
          >
            <Plus size={ICON.lg} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
          </StepButton>
        </Stepper>
        <PresetRow role="group" aria-label={copy.monthlyPresetsLabel}>
          {QUICK_CALC_MONTHLY_PRESETS.map((preset) => (
            <OptionButton
              key={preset}
              type="button"
              $compact
              aria-pressed={preset === monthly}
              onClick={() => setMonthly(preset)}
            >
              {formatManwonAmount(preset)}
            </OptionButton>
          ))}
        </PresetRow>
      </FieldBlock>

      {/* 🔴 목적지는 목표 카드와 같은 주소(`/simulator?goal=…`)다 — 새 쿼리 파라미터를 만들지 않는다. */}
      <CtaLink to={landingGoalPath(goal)} data-quick-calc-cta onClick={() => onSimulate(goal, monthly)}>
        {copy.cta}
        <ArrowRight size={ICON.lg} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
      </CtaLink>
      <CtaHint>{copy.ctaHint}</CtaHint>

      <AssumptionNote>
        <AssumptionLabel>
          <Info size={ICON.xs} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
          {HOME_COPY.assumptionsPrefix}
        </AssumptionLabel>
        <AssumptionChips>
          {assumptions.map(({ label, value }) => (
            <AssumptionChip key={label}>
              {label} <b>{value}</b>
            </AssumptionChip>
          ))}
        </AssumptionChips>
      </AssumptionNote>
    </CalcCard>
  );
}
