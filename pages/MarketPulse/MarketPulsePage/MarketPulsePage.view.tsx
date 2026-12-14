import { Activity, ArrowRight, BarChart3, Gauge, Globe2, Info, Landmark, LineChart, Scale, Smile, Thermometer } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button, IconTile, PageHero, SectionHeader } from '@/components/common';
import type { IconTileTone } from '@/components/common';
import { PULSE_AXIS_LABEL, ZONE_LABEL, type PulseAxis, type PulseIndicator } from '@/shared/lib/marketPulse';
import { SIMULATOR_PATH } from '@/shared/constants/routes';
import { ANALYTICS_EVENT, track } from '@/shared/lib/analytics';
import { ICON } from '@/shared/styles';
import { PulseCard } from '../components';
import { MARKET_PULSE_COPY as copy } from '../copy';
import { AXIS_ORDER } from '../utils';
import {
  AxisSection,
  CardGrid,
  Disclaimer,
  LegendBody,
  LegendBox,
  LegendCaution,
  LegendChip,
  LegendLevel,
  LegendLevels,
  LegendTitle,
  NudgeBody,
  NudgeBox,
  NudgeCta,
  NudgeText,
  NudgeTitle,
  PageBody,
  StatusBox,
  SummaryCard,
  SummaryCount,
  SummaryGrid,
  SummaryLegendLink,
  SummaryTile
} from './MarketPulsePage.styled';
import type { MarketPulseViewProps } from './MarketPulsePage.types';

/** 범례 칩의 색 — `ZONE_VISUAL` 과 같은 순서(안정→보통→주의→경계)를 쓴다. */
const LEGEND_TONES = ['accent', 'neutral', 'warning', 'danger'] as const;

/** 요약에서 세는 네 구간 — 범례와 같은 순서. `참고`·`받지 못함` 은 척도 밖이라 세지 않는다. */
const SUMMARY_ZONES = ['calm', 'normal', 'elevated', 'stressed'] as const;

/**
 * 축 머리의 아이콘 타일(장식 — 축 이름이 글자로 옆에 선다).
 * ⚠ 타일 색에 accent·warning·danger 를 쓰지 않는다 — 이 화면에서 그 색들은 지표 **구간**을 뜻한다.
 */
const AXIS_ICON: Record<PulseAxis, { tone: IconTileTone; glyph: ReactNode }> = {
  volatility: { tone: 'brand', glyph: <Activity size={ICON.md} strokeWidth={ICON.stroke} /> },
  credit: { tone: 'identity', glyph: <Landmark size={ICON.md} strokeWidth={ICON.stroke} /> },
  sentiment: { tone: 'accentAlt', glyph: <Smile size={ICON.md} strokeWidth={ICON.stroke} /> },
  macro: { tone: 'brand', glyph: <Globe2 size={ICON.md} strokeWidth={ICON.stroke} /> },
  valuation: { tone: 'identity', glyph: <Scale size={ICON.md} strokeWidth={ICON.stroke} /> },
  breadth: { tone: 'accentAlt', glyph: <BarChart3 size={ICON.md} strokeWidth={ICON.stroke} /> }
};

/** `2026-08-09T06:08:15.000Z` → `8월 9일 15:08`. 표시 전용이라 로컬 시각으로 읽어도 된다. */
const formatFetchedAt = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.getMonth() + 1}월 ${date.getDate()}일 ${String(date.getHours()).padStart(2, '0')}:${String(
    date.getMinutes()
  ).padStart(2, '0')}`;
};

/** 구간별 지표 수. 척도 밖(참고·받지 못함)은 세지 않는다. */
const countZones = (indicators: readonly PulseIndicator[]) =>
  SUMMARY_ZONES.map((zone) => ({ zone, count: indicators.filter((indicator) => indicator.zone === zone).length }));

export function MarketPulseView({ state, onReload }: MarketPulseViewProps) {
  const zoneCounts = state.status === 'ready' ? countZones(state.snapshot.indicators) : [];
  const countedTotal = zoneCounts.reduce((sum, item) => sum + item.count, 0);

  return (
    <PageBody>
      <PageHero
        icon={<Thermometer size={20} strokeWidth={1.8} aria-hidden focusable={false} />}
        title={copy.title}
        titleAs="h1"
        lede={copy.lede}
        meta={
          state.status === 'ready'
            ? `${copy.updatedPrefix} ${formatFetchedAt(state.snapshot.fetchedAt)}`
            : undefined
        }
      />

      {/* 🔴 지표보다 먼저 읽혀야 한다 — 이 화면이 무엇이고 무엇이 아닌지를 정하는 문장이다. */}
      <Disclaimer role="note">
        <Info size={ICON.md} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
        <span>{copy.disclaimer}</span>
      </Disclaimer>

      {state.status === 'loading' ? <StatusBox>{copy.loading}</StatusBox> : null}

      {state.status === 'failed' ? (
        <StatusBox>
          <strong>{copy.failedTitle}</strong>
          <span>{copy.failedBody}</span>
          {/* 🔴 자동 재시도는 없다 — 상류가 연속 호출을 차단한다. 다시 받는 것은 사람이 누를 때만. */}
          <Button variant="secondary" size="sm" onClick={onReload}>
            {copy.retry}
          </Button>
        </StatusBox>
      ) : null}

      {/*
        맨 위 요약(2026-12-14 개편) — 화면에 들어와 처음 보는 답. 구간별 **센 수**만 말하고 결론은 내리지 않는다.
        🔴 구간은 칩의 **글자**가 말한다(색은 거들 뿐). 숫자는 본문색이다.
      */}
      {state.status === 'ready' && countedTotal > 0 ? (
        <AxisSection aria-labelledby="pulse-summary">
          <SectionHeader
            title={copy.zoneSummary.title}
            titleId="pulse-summary"
            description={copy.zoneSummary.description(countedTotal)}
            icon={
              <IconTile tone="brand" size="sm">
                <Gauge size={ICON.sm} strokeWidth={ICON.stroke} />
              </IconTile>
            }
          />
          <SummaryCard>
            <SummaryGrid>
              {zoneCounts.map(({ zone, count }, index) => (
                <SummaryTile key={zone} $muted={count === 0}>
                  <LegendChip $tone={LEGEND_TONES[index]}>{ZONE_LABEL[zone]}</LegendChip>
                  <SummaryCount>
                    {count}
                    <small>{copy.zoneSummary.unit}</small>
                  </SummaryCount>
                </SummaryTile>
              ))}
            </SummaryGrid>
            <SummaryLegendLink href="#pulse-legend">{copy.zoneSummary.legendLink}</SummaryLegendLink>
          </SummaryCard>
        </AxisSection>
      ) : null}

      {state.status === 'ready'
        ? AXIS_ORDER.map((axis) => {
            const indicators = state.snapshot.indicators.filter((indicator) => indicator.axis === axis);
            /* 그 축에 지표가 하나도 없으면 빈 제목만 남기지 않는다. */
            if (indicators.length === 0) return null;
            const axisIcon = AXIS_ICON[axis as PulseAxis];

            return (
              <AxisSection key={axis} aria-labelledby={`axis-${axis}`}>
                <SectionHeader
                  title={PULSE_AXIS_LABEL[axis as PulseAxis]}
                  titleId={`axis-${axis}`}
                  description={copy.axisNote[axis as PulseAxis]}
                  icon={
                    <IconTile tone={axisIcon.tone} size="sm">
                      {axisIcon.glyph}
                    </IconTile>
                  }
                />
                <CardGrid>
                  {indicators.map((indicator) => (
                    <PulseCard key={indicator.id} indicator={indicator} />
                  ))}
                </CardGrid>
              </AxisSection>
            );
          })
        : null}

      {state.status === 'ready' ? (
        <LegendBox aria-labelledby="pulse-legend">
          <LegendTitle id="pulse-legend">{copy.zoneLegendTitle}</LegendTitle>
          <LegendBody>{copy.zoneLegendBody}</LegendBody>
          {/* 🔴 네 단계를 색 칩 + 이름 + 풀이로 함께 보여 준다 — 색만으로는 채널이 되지 못한다. */}
          <LegendLevels>
            {copy.zoneLevels.map((level, index) => (
              <LegendLevel key={level.name}>
                <LegendChip $tone={LEGEND_TONES[index]}>{level.name}</LegendChip>
                <span>{level.body}</span>
              </LegendLevel>
            ))}
          </LegendLevels>
          <LegendCaution>{copy.zoneLegendCaution}</LegendCaution>
        </LegendBox>
      ) : null}

      {/*
        🔴 시뮬레이터로 잇는 넛지(연결⑤). 상태와 무관하게 늘 보인다 — 지표를 못 받았어도 "타이밍보다
           기간"이라는 문장은 그대로 참이고, 막다른 화면 대신 다음 걸음을 준다.
        🔴 클릭을 계측한다(도착이 아니라) — 시뮬레이터 도착은 URL 에 표식이 없어 셀 수 없다.
      */}
      <NudgeBox aria-labelledby="pulse-nudge">
        <IconTile tone="accentAlt">
          <LineChart size={ICON.xl} strokeWidth={ICON.stroke} />
        </IconTile>
        <NudgeText>
          <NudgeTitle id="pulse-nudge">{copy.simulatorNudge.title}</NudgeTitle>
          <NudgeBody>{copy.simulatorNudge.body}</NudgeBody>
        </NudgeText>
        <NudgeCta to={SIMULATOR_PATH} onClick={() => track(ANALYTICS_EVENT.MARKET_PULSE_TO_SIMULATOR)}>
          {copy.simulatorNudge.cta}
          <ArrowRight size={16} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
        </NudgeCta>
      </NudgeBox>
    </PageBody>
  );
}

export default MarketPulseView;
