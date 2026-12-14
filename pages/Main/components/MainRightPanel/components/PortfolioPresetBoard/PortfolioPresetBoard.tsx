import { useCallback, useId, useMemo, useState } from 'react';
import { Card } from '@/components';
import { BrandGlyph, Button, PickCard } from '@/components/common';
import { SIMULATOR_COPY, TOUR_TARGET } from '@/shared/constants';
import {
  PRESET_ICON_BY_ID,
  PRESET_ICON_FALLBACK,
  PRESET_ICON_STROKE,
  buildPresetMetrics,
  groupPortfolioPresets,
  type PortfolioPresetGroupId,
  type PortfolioPresetPlaceholder
} from '@/shared/constants/portfolioPresets';
import {
  PortfolioPresetAppliedTag,
  PortfolioPresetCore,
  PortfolioPresetDesc,
  PortfolioPresetFacts,
  PortfolioPresetFallbackText,
  PortfolioPresetGrid,
  PortfolioPresetGroupBadge,
  PortfolioPresetGroupHead,
  PortfolioPresetGroupHint,
  PortfolioPresetGroups,
  PortfolioPresetGroupsLead,
  PortfolioPresetGroupSection,
  PortfolioPresetGroupTitle,
  PortfolioPresetIntro,
  PortfolioPresetIntroCopy,
  PortfolioPresetIntroEyebrow,
  PortfolioPresetIntroGlyph,
  PortfolioPresetIntroLede,
  PortfolioPresetIntroTitle,
  PortfolioPresetMetric,
  PortfolioPresetMetricLabel,
  PortfolioPresetMetrics,
  PortfolioPresetMetricValue,
  PortfolioPresetMoreButton,
  PortfolioPresetShowAllRow,
  QuickStartAction,
  QuickStartBody,
  QuickStartItem,
  QuickStartList,
  QuickStartTitle,
  type PresetTone
} from './PortfolioPresetBoard.styled';
import { PRESET_CAP_AXIS } from './PortfolioPresetBoard.utils';
import type { PortfolioPresetBoardProps } from './PortfolioPresetBoard.types';

const BOARD_COPY = {
  onboarding: {
    title: '추천 포트폴리오로 시작해보세요',
    subtitle: '하나를 고르면 설정이 자동으로 채워집니다. 언제든 투자 설정에서 바꿀 수 있습니다.'
  },
  browse: {
    title: '다른 구성으로 바꿔 보세요',
    subtitle: '성향을 펼쳐 고르면 위 결과가 그 구성으로 다시 계산됩니다.'
  }
} as const;

/**
 * 결과가 이미 있는 화면(`browse`)에서 그룹마다 처음 펼쳐 두는 카드 수 — **0** 이다. 결과 아래에서 프리셋 벽이
 * 결과보다 길어지면 화면의 주인이 바뀐다. 그룹 이름 네 줄만 남기고 카드는 사용자가 펼칠 때 그린다.
 */
const BROWSE_VISIBLE_PER_GROUP = 0;

/**
 * 빈 상태의 **대표 카드** — 성향 묶음마다 맨 앞 한 장(그래서 4장). 어느 프리셋이 대표인지는 데이터 순서가 정한다
 * (화면에 id 를 적지 않는다 — test/main/portfolioPresetGroups.test.ts 가 지킨다). 나머지는 "전체 보기"가 연다.
 */
const FEATURED_PER_GROUP = 1;

/**
 * 시뮬레이션 결과가 없을 때의 대체 카드이자, **결과가 있을 때 아래에 붙는 "다른 구성" 고르개**다.
 *
 * 2026-07-31 리워크 V1 로 세 가지가 바뀌었다.
 *  ① 13지선다 → **성향 4묶음 × 2장 + 더 보기**(묶음은 데이터에서 파생 — `groupPortfolioPresets`).
 *  ② 카드의 4행 스펙표 → **지표 2개**(목표 월배당·투자 기간). 나머지는 적용 후 결과가 말한다.
 *  ③ `variant='browse'` — 첫 방문 프리필처럼 **결과가 이미 있는 화면**에서도 쓰인다.
 *     그때는 장식 워시(`wash`)가 아니라 평범한 본문 카드다(한 화면 틴트 면 상한 보호).
 *
 * 🔴 `TOUR_TARGET.portfolioPresets` 앵커는 그룹 스택에 붙어 있다 — 이 보드를 옮기거나 갈아끼울 때
 *    앵커를 함께 옮겨라. 앵커가 사라져도 화면은 멀쩡하고 전 스위트가 그린이다(투어만 조용히 건너뛴다).
 */
function PortfolioPresetBoard({
  isPortfolioEmpty,
  onPresetSelect,
  variant = 'onboarding',
  appliedPresetId = null,
  onAddTicker,
  onOpenSettings,
  isSplitLayout = false,
  settingsTargetId
}: PortfolioPresetBoardProps) {
  const headingIdPrefix = useId();
  const groupsId = useId();
  const isOnboarding = variant === 'onboarding';
  /* browse 는 그룹 머리만(0장), onboarding 은 전체 목록(펼침)을 위해 모든 카드를 visible 쪽에 담는다. */
  const sections = useMemo(() => groupPortfolioPresets(isOnboarding ? Number.MAX_SAFE_INTEGER : BROWSE_VISIBLE_PER_GROUP), [
    isOnboarding
  ]);
  const featured = useMemo(
    () =>
      groupPortfolioPresets(FEATURED_PER_GROUP).flatMap(({ group, visible }) =>
        visible.map((preset) => ({ preset, tone: group.tone }))
      ),
    []
  );
  const totalPresetCount = useMemo(() => sections.reduce((sum, section) => sum + section.visible.length + section.hidden.length, 0), [
    sections
  ]);
  const [expandedGroups, setExpandedGroups] = useState<readonly PortfolioPresetGroupId[]>([]);
  /* 빈 상태에서 대표 4장 → 전체(묶음별) 목록으로 펼쳤는가. */
  const [isShowingAll, setIsShowingAll] = useState(false);

  const toggleGroup = useCallback((groupId: PortfolioPresetGroupId) => {
    setExpandedGroups((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId]
    );
  }, []);

  const copy = BOARD_COPY[variant];

  if (!isPortfolioEmpty && variant === 'onboarding') {
    return (
      <Card title="결과">
        <PortfolioPresetFallbackText>입력값 오류를 수정하면 결과가 표시됩니다.</PortfolioPresetFallbackText>
      </Card>
    );
  }

  /**
   * 카드 한 장. 껍데기(면·라운드 30~34px·6px 레일 캡·40px 글리프 배지·제목 크기·hover 부상)는
   * 공용 `PickCard` 가 소유한다 — 이 화면은 **무엇을 담을지**만 정한다.
   *
   * 🔴 **6요소 전부 그대로다**: 아이콘(캡 글리프) · 제목 · [지금 적용됨] 태그 · 훅 · coreType ·
   *    지표 2개. 하나라도 빠지면 "고르는 근거"가 카드 밖으로 나간다.
   *
   * `selected` 를 쓰지 않고 태그를 `titleRight` 로 넘기는 이유: 부품의 기본 배지는 "선택됨"이라고
   * 말하는데, 이 화면에서 정확한 말은 **"지금 적용됨"**(고른 것이 이미 계산에 반영돼 있다)이다.
   * 둘을 함께 켜면 같은 자리에 배지가 두 개 뜬다.
   */
  const renderCard = (preset: PortfolioPresetPlaceholder, tone: PresetTone, titleAs: 'h3' | 'h4' = 'h4') => {
    const PresetIcon = PRESET_ICON_BY_ID[preset.id] ?? PRESET_ICON_FALLBACK;
    const isApplied = appliedPresetId === preset.id;

    return (
      <PickCard
        key={preset.id}
        /* h3(묶음) → h4(카드). 레벨을 건너뛰지 않는다 — 묶음 머리가 없는 대표 카드는 h3 다. */
        titleAs={titleAs}
        title={preset.title}
        ariaLabel={`${preset.title} 구성 적용`}
        onClick={() => onPresetSelect(preset)}
        titleRight={isApplied ? <PortfolioPresetAppliedTag>지금 적용됨</PortfolioPresetAppliedTag> : null}
        cap={{
          ...PRESET_CAP_AXIS[tone],
          kind: 'rail',
          /* 🔴 글리프는 타입상 필수다 — 레일 색이 단독 채널이 되면 회색조에서 묶음이 사라진다.
             프리셋마다 다른 모양이 색과 같은 것을 말한다. */
          glyph: <PresetIcon size={20} strokeWidth={PRESET_ICON_STROKE} aria-hidden focusable={false} />
        }}
      >
        <PortfolioPresetFacts>
          <PortfolioPresetDesc>{preset.hook}</PortfolioPresetDesc>
          <PortfolioPresetCore>{preset.coreType}</PortfolioPresetCore>
          <PortfolioPresetMetrics>
            {buildPresetMetrics(preset).map((metric) => (
              <PortfolioPresetMetric key={metric.label}>
                <PortfolioPresetMetricLabel>{metric.label}</PortfolioPresetMetricLabel>
                <PortfolioPresetMetricValue>{metric.value}</PortfolioPresetMetricValue>
              </PortfolioPresetMetric>
            ))}
          </PortfolioPresetMetrics>
        </PortfolioPresetFacts>
      </PickCard>
    );
  };

  /** 묶음별 목록 — browse(그룹 머리 + 펼치기)와 빈 상태의 "전체 보기"가 같은 모양을 쓴다. */
  const renderGroupSections = () =>
    sections.map(({ group, visible, hidden }) => {
      const headingId = `${headingIdPrefix}-${group.id}`;
      const isExpanded = isOnboarding || expandedGroups.includes(group.id);
      const GroupIcon = group.icon;
      const shown = isExpanded ? [...visible, ...hidden] : visible;

      return (
        <PortfolioPresetGroupSection key={group.id} aria-labelledby={headingId}>
          <PortfolioPresetGroupHead>
            <PortfolioPresetGroupBadge tone={group.tone}>
              <GroupIcon size={14} strokeWidth={PRESET_ICON_STROKE} aria-hidden focusable={false} />
            </PortfolioPresetGroupBadge>
            <PortfolioPresetGroupTitle id={headingId}>{group.label}</PortfolioPresetGroupTitle>
            <PortfolioPresetGroupHint>{group.hint}</PortfolioPresetGroupHint>
            {!isOnboarding && hidden.length > 0 ? (
              <PortfolioPresetMoreButton type="button" aria-expanded={isExpanded} onClick={() => toggleGroup(group.id)}>
                {/* browse 는 앞서 보이는 카드가 없으므로 "더"를 뺀다(spec 13장 카피 규칙). */}
                {isExpanded ? '접기' : `${hidden.length}개 보기`}
              </PortfolioPresetMoreButton>
            ) : null}
          </PortfolioPresetGroupHead>

          {shown.length > 0 ? (
            <PortfolioPresetGrid>{shown.map((preset) => renderCard(preset, group.tone))}</PortfolioPresetGrid>
          ) : null}
        </PortfolioPresetGroupSection>
      );
    });

  if (!isOnboarding) {
    return (
      /* 결과가 이미 있는 화면(browse)에서는 평범한 본문 카드다 — 결과 카드들 아래에 큰 틴트 면이 또 깔리면
         한 화면 틴트 상한을 넘는다. 카드 헤더 한 줄로 충분하다. */
      <Card title={copy.title} subtitle={copy.subtitle}>
        {/* `role="group"` 을 명시한다 — 이름표를 단 평범한 div 는 접근성 트리에서 이름이 **무시된다**
            (제네릭 역할엔 접근명이 붙지 않는다). 앵커도 이 요소가 갖는다. */}
        <PortfolioPresetGroups role="group" data-tour={TOUR_TARGET.portfolioPresets} aria-label="포트폴리오 프리셋 목록">
          {renderGroupSections()}
        </PortfolioPresetGroups>
      </Card>
    );
  }

  const quick = SIMULATOR_COPY.quickStart;

  return (
    /* 빈 상태는 이 앱의 첫인상이다 — 회색 면이 아니라 "여기서 시작하세요"라고 말하는 장식 표면(파스텔 워시)으로 둔다.
       🔴 카드 제목은 **비운다** — 제목은 아래 Intro 의 큰 제목이 지고 있고, 카드 헤더까지 켜면 같은 문장이 두 번 선다. */
    <Card tone="wash">
      <PortfolioPresetIntro>
        {/* 마스코트는 빈 상태(고르는 면)에만 — data 면(표·차트)에는 두지 않는다는 규칙 그대로다. */}
        <PortfolioPresetIntroGlyph>
          {/* 96 = 브랜드 마크 계단의 "빈 상태 마스코트" 자리다(test/shared/iconConsistency).
              아이콘 계단(12~24)과 섞지 않는다 — 이건 아이콘이 아니라 마크다. */}
          <BrandGlyph size={96} />
        </PortfolioPresetIntroGlyph>
        <PortfolioPresetIntroCopy>
          <PortfolioPresetIntroEyebrow>시작하기</PortfolioPresetIntroEyebrow>
          <PortfolioPresetIntroTitle>{copy.title}</PortfolioPresetIntroTitle>
          <PortfolioPresetIntroLede>{copy.subtitle}</PortfolioPresetIntroLede>
        </PortfolioPresetIntroCopy>
      </PortfolioPresetIntro>

      {/*
        🔴 **3단계 빠른 시작**(2026-12-14 개편). 예전 빈 상태는 13장짜리 프리셋 벽이라 스크롤만 길었다.
        지금은 "결과가 나오려면 무엇을 하면 되는지"를 세 칸으로 먼저 말한다 — ①고르기 ②직접 추가 ③조건.
        ③은 폭에 따라 갈린다: PC 는 조건 패널이 이미 왼쪽에 있어 안내만, 1단은 드로어를 여는 버튼.
      */}
      <QuickStartList aria-label={quick.ariaLabel}>
        <QuickStartItem>
          <QuickStartTitle>{quick.pickTitle}</QuickStartTitle>
          <QuickStartBody>{quick.pickBody}</QuickStartBody>
        </QuickStartItem>
        <QuickStartItem>
          <QuickStartTitle>{quick.addTitle}</QuickStartTitle>
          <QuickStartBody>{quick.addBody}</QuickStartBody>
          {onAddTicker ? (
            <QuickStartAction>
              <Button type="button" variant="secondary" size="sm" onClick={onAddTicker}>
                {quick.addAction}
              </Button>
            </QuickStartAction>
          ) : null}
        </QuickStartItem>
        <QuickStartItem>
          <QuickStartTitle>{quick.conditionTitle}</QuickStartTitle>
          <QuickStartBody>{isSplitLayout ? quick.conditionBodySplit : quick.conditionBodyCompact}</QuickStartBody>
          {!isSplitLayout && onOpenSettings ? (
            <QuickStartAction>
              <Button type="button" variant="secondary" size="sm" aria-controls={settingsTargetId} onClick={onOpenSettings}>
                {quick.conditionAction}
              </Button>
            </QuickStartAction>
          ) : null}
        </QuickStartItem>
      </QuickStartList>

      <PortfolioPresetGroupsLead>{quick.featuredLead}</PortfolioPresetGroupsLead>

      {/*
        대표 4장(성향마다 1장) → "전체 보기"로 묶음별 전체. 🔴 프리셋은 **전부** 계속 고를 수 있어야 한다 —
        펼침 버튼이 사라지거나 대표만 남으면 나머지가 화면에서 닿지 않는다.
        투어 앵커(portfolio-presets)는 접힘·펼침과 무관하게 이 묶음이 갖는다.
      */}
      <PortfolioPresetGroups
        id={groupsId}
        role="group"
        data-tour={TOUR_TARGET.portfolioPresets}
        aria-label="포트폴리오 프리셋 목록"
      >
        {isShowingAll ? (
          renderGroupSections()
        ) : (
          <PortfolioPresetGrid>{featured.map(({ preset, tone }) => renderCard(preset, tone, 'h3'))}</PortfolioPresetGrid>
        )}
      </PortfolioPresetGroups>

      {totalPresetCount > featured.length ? (
        <PortfolioPresetShowAllRow>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-expanded={isShowingAll}
            aria-controls={groupsId}
            onClick={() => setIsShowingAll((prev) => !prev)}
          >
            {isShowingAll ? quick.collapse : quick.showAll(totalPresetCount)}
          </Button>
        </PortfolioPresetShowAllRow>
      ) : null}
    </Card>
  );
}

export default PortfolioPresetBoard;
