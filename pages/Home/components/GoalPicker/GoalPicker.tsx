import { useMemo } from 'react';
import { IconTile } from '@/components/common';
import { LANDING_ASSET_GOALS, LANDING_DIVIDEND_GOALS, type LandingGoalKind } from '@/shared/constants/landingGoals';
import { ICON } from '@/shared/styles';
import { HOME_COPY } from '../../copy';
import { buildGoalCards } from './GoalPicker.utils';
import {
  GoalCaption,
  GoalCard,
  GoalGrid,
  GoalGroup,
  GoalItem,
  GoalLabel,
  GoalPreviewBlock,
  GoalPreviewLead,
  GoalPreviewValue,
  GoalTop,
  GroupHead,
  GroupHint,
  PickerRoot
} from './GoalPicker.styled';
import type { GoalCardModel, GoalPickerProps } from './GoalPicker.types';

/**
 * 첫 화면의 **목표 여섯**.
 *
 * ## 🔴 `Link` 다 (버튼 + navigate 가 아니다)
 * 콜백은 **계측만** 한다. 이동은 `Link` 가 하므로 가운데 클릭·`Cmd+클릭`·"새 탭에서 열기"·주소
 * 미리보기가 전부 살아 있다 — `onClick` 에서 `navigate()` 를 부르면 그것들이 조용히 죽는다
 * (`LevelPicker` 가 같은 이유로 같은 형태다).
 *
 * ## 🔴 묶음마다 `section` + 머리(`h3`)다
 * 자산 셋과 배당 셋은 **성격이 다른 두 목록**이라, 화면 낭독기에게도 그렇게 들려야 한다.
 * 하나의 `ul` 여섯 항목으로 합치면 "목표 여섯 개" 로만 들리고 자산·배당의 구분이 사라진다.
 * ⚠ 이 화면의 `h1` 은 히어로가, 이 목록 전체의 `h2` 는 바깥 `SectionHeader`("목표별로 미리 보기")가 갖는다 —
 *   그래서 묶음 머리는 `h3` 다(2026-12-14 개편 전에는 `h2` 였다).
 *
 * ## 색은 묶음이 소유한다
 * `tone` 하나가 묶음 머리의 막대와 아이콘 타일에 흐른다. 🔴 카드마다 다른 색을 주지 마라 —
 * 이유는 `GoalPicker.styled.ts` 머리말(위계가 아니라 소음이 되고, 목표를 권하는 것처럼 보인다).
 * 🔴 2026-12-14: 카드 면·답 숫자에서는 색을 뺐다 — 흰 카드 + 본문색 숫자(DESIGN.md 1장, 숫자는 진지하게).
 *
 * ## 계산 가정은 히어로가 소유한다(2026-12-14)
 * 이 카드들의 숫자는 히어로 바로 계산(`QuickCalc`)과 **같은 가정**에서 나온다. 가정 칩은 화면에 한 번,
 * 가장 큰 숫자 아래(히어로 카드)에 둔다 — 두 번 그리면 같은 근거가 두 곳에서 따로 놀기 시작한다.
 *
 * ⚠ 문구·목표값은 `shared/constants/landingGoals` 와 `HOME_COPY` 가 소유한다. 여기서 다시 적지 마라.
 */
export default function GoalPicker({ onSelectGoal }: GoalPickerProps) {
  // 여섯 장 전부 순수 산수라 값이 변하지 않는다 — 렌더마다 다시 만들 이유가 없다.
  const assetCards = useMemo(() => buildGoalCards(LANDING_ASSET_GOALS), []);
  const dividendCards = useMemo(() => buildGoalCards(LANDING_DIVIDEND_GOALS), []);

  return (
    <PickerRoot>
      <GoalGroupBlock
        tone="asset"
        label={HOME_COPY.groups.asset.label}
        hint={HOME_COPY.groups.asset.hint}
        cards={assetCards}
        onSelectGoal={onSelectGoal}
      />
      <GoalGroupBlock
        tone="dividend"
        label={HOME_COPY.groups.dividend.label}
        hint={HOME_COPY.groups.dividend.hint}
        cards={dividendCards}
        onSelectGoal={onSelectGoal}
      />
    </PickerRoot>
  );
}

type GoalGroupBlockProps = {
  tone: LandingGoalKind;
  label: string;
  hint: string;
  cards: GoalCardModel[];
} & GoalPickerProps;

/** 묶음 하나(라벨 + 3칸). 자산·배당이 **같은 형태**임을 코드로 못박는다 — 한쪽만 손대는 사고를 막는다. */
function GoalGroupBlock({ tone, label, hint, cards, onSelectGoal }: GoalGroupBlockProps) {
  return (
    <GoalGroup>
      <GroupHead tone={tone}>
        {label}
        <GroupHint>{hint}</GroupHint>
      </GroupHead>
      <GoalGrid>
        {cards.map(({ goal, to, preview, Icon }) => (
          <GoalItem key={goal.id}>
            <GoalCard
              to={to}
              /* 접힘 위 프로브와 테스트가 이 속성으로 카드를 찾는다 — 배열 순서가 바뀌어도 같은 곳이다. */
              data-home-goal={goal.id}
              onClick={() => onSelectGoal(goal)}
            >
              <GoalTop>
                {/* 색은 묶음이 소유한다(자산 = accent · 배당 = accentAlt). 라벨이 늘 옆에 글자로 있다. */}
                <IconTile tone={tone === 'asset' ? 'accent' : 'accentAlt'} size="sm">
                  <Icon size={ICON.md} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
                </IconTile>
                <GoalLabel>{goal.label}</GoalLabel>
              </GoalTop>
              {/* 계산이 안 되면 답 블록 자체를 그리지 않는다(빈 자리를 남기면 카드 높이가 들쭉날쭉해진다). */}
              {preview === null ? null : (
                <GoalPreviewBlock>
                  <GoalPreviewLead>{preview.lead}</GoalPreviewLead>
                  <GoalPreviewValue>{preview.value}</GoalPreviewValue>
                </GoalPreviewBlock>
              )}
              <GoalCaption>{goal.caption}</GoalCaption>
            </GoalCard>
          </GoalItem>
        ))}
      </GoalGrid>
    </GoalGroup>
  );
}
