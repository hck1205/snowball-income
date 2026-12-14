import { useRef } from 'react';
import { ArrowRight, Compass, RotateCcw, Sparkles } from 'lucide-react';
import { HippoCoinScene, IconTile, SectionHeader } from '@/components/common';
import { ICON } from '@/shared/styles';
import { HOME_COPY } from '../copy';
import { CommunityHighlights, GoalPicker, QuickCalc, ToolGrid } from '../components';
import type { HomePageViewProps } from './HomePage.types';
import {
  ExtraAction,
  ExtraBody,
  ExtraChevron,
  ExtraLead,
  GoalsSection,
  HeroIntro,
  HeroLede,
  HeroMascot,
  HeroSection,
  HeroTitle,
  HomeDisclaimer,
  HomeStack,
  ResumeCard,
  StarterCard,
  StarterRow
} from './HomePage.styled';

const copy = HOME_COPY;

/**
 * 첫 화면(`/`)의 **순수 뷰**.
 *
 * ## 수직 순서 (2026-12-14 개편 — docs/redesign/BRIEF.md §4)
 * ① 히어로 = 질문 + **바로 계산**(`QuickCalc`) → ② (조건부) 이어서 계산하기 → ③ 목표 여섯 →
 * ④ 처음이라면(성향 테스트 · 둘러보기) → ⑤ 도구 바로가기 → ⑥ 커뮤니티 → ⑦ 면책.
 *
 * 개편 전에는 ③ 이 첫 화면의 전부였고 그 접힘 예산 때문에 위에 아무것도 두지 못했다. 지금은 첫 화면의 질문
 * ("얼마를 모으고 싶으세요?")에 히어로가 **그 자리에서** 답한다 — 목표를 하나 고르고 매달 넣을 돈을 고르면
 * 걸리는 기간·모이는 자산·그때 월 배당이 큰 숫자로 바뀐다. 목표 여섯은 그 아래에서 목표별 입구가 된다.
 *
 * 🔴 **재방문 카드는 히어로 바로 아래**다 — 돌아온 사람에게는 그것이 가장 할 일이다(BRIEF 지시).
 * 🔴 **성향 테스트 · 둘러보기는 목표 여섯 뒤**다 — "여섯 중 내 것이 없다"는 사람의 출구라서 목표를 본 다음에
 *   만나야 뜻이 선다. 둘 중에서는 성향 테스트가 먼저다(답을 주는 쪽이 읽을 거리를 주는 쪽보다 앞선다).
 *
 * ## 🔴 이 화면은 계산 엔진을 부르지 않는다
 * 숫자는 전부 `shared/lib/goalPlan` 의 순수 산수다. 엔진을 부르면 첫 화면 번들에 시뮬레이션 코드가 통째로 실린다.
 *
 * ## 모션 0 · 모달 0
 * 스크롤 진입 애니메이션·패럴랙스·카운트업·`role="dialog"` 전부 금지다(초기 `opacity:0` 이 콘텐츠를 영영
 * 숨긴 사고 이력). 호버·누름 반응만 있다.
 */
export default function HomePageView({
  viewModel,
  onSelectGoal,
  onQuickCalc,
  onQuiz,
  onBrowse,
  onResume,
  onSelectTool,
  onSelectCommunity
}: HomePageViewProps) {
  /** 히어로가 문서의 시작임을 표시한다 — `tabIndex={-1}` 이 있어야 훗날 포커스를 넘길 수 있다. */
  const heroRef = useRef<HTMLElement>(null);

  return (
    <HomeStack>
      <HeroSection ref={heroRef} tabIndex={-1} aria-labelledby="home-hero-title">
        <HeroIntro>
          {/* 헤더 워드마크는 span 이므로(AppHeader 기본값) 이 제목이 문서의 유일한 h1 이다. */}
          <HeroTitle id="home-hero-title">{copy.hero.title}</HeroTitle>
          <HeroLede>{copy.hero.lede}</HeroLede>
          {/* 귀여움은 히어로 장식에만 — 숫자 옆이 아니다. 넓은 화면에서만 선다(좁은 폭은 헤더 로고가 이미 하마다).
              lazy 인 이유: 좁은 폭에서 숨긴 그림을 받지 않게 한다(숨은 lazy 이미지는 내려받지 않는다). */}
          <HeroMascot>
            <HippoCoinScene size={240} loading="lazy" />
          </HeroMascot>
        </HeroIntro>
        <QuickCalc onSimulate={onQuickCalc} />
      </HeroSection>

      {viewModel.hasStoredWorkspace ? (
        <ResumeCard type="button" data-home-cta="resume" onClick={onResume}>
          <IconTile tone="brand">
            <RotateCcw size={ICON.xl} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
          </IconTile>
          <ExtraBody>
            <ExtraLead>{copy.resume.notice}</ExtraLead>
            <ExtraAction data-extra-action>{copy.resume.action}</ExtraAction>
          </ExtraBody>
          <ExtraChevron data-extra-chevron>
            <ArrowRight size={ICON.lg} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
          </ExtraChevron>
        </ResumeCard>
      ) : null}

      <GoalsSection aria-labelledby="home-goals-title">
        <SectionHeader title={copy.goalsSection.title} titleId="home-goals-title" description={copy.goalsSection.description} />
        <GoalPicker onSelectGoal={onSelectGoal} />
      </GoalsSection>

      {/* 🔴 둘 다 **카드**다 — 카드 옆 맨 글줄은 안 읽힌다(2026-08-27 사용자 지적).
          `data-home-cta` 는 테스트·프로브의 앵커다. 문구가 바뀌어도 같은 곳을 가리킨다. */}
      <StarterRow>
        {/* 성향 테스트 — 이 카드를 지우면 내비의 테스트 항목을 되살려야 한다(copy 주석의 이유). */}
        <StarterCard to={copy.quiz.to} data-home-cta="investor-type" onClick={onQuiz}>
          <IconTile tone="accent">
            <Sparkles size={ICON.xl} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
          </IconTile>
          <ExtraBody>
            <ExtraLead>{copy.quiz.lede}</ExtraLead>
            <ExtraAction data-extra-action>{copy.quiz.action}</ExtraAction>
          </ExtraBody>
          <ExtraChevron data-extra-chevron>
            <ArrowRight size={ICON.lg} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
          </ExtraChevron>
        </StarterCard>

        {/* 🔴 출구. 이 카드가 없으면 여섯 중 자기 것이 없는 사람이 갈 곳을 잃는다. */}
        <StarterCard to={copy.browse.to} data-home-cta="about" onClick={onBrowse}>
          <IconTile tone="neutral">
            <Compass size={ICON.xl} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
          </IconTile>
          <ExtraBody>
            <ExtraLead>{copy.browse.lede}</ExtraLead>
            <ExtraAction data-extra-action>{copy.browse.action}</ExtraAction>
          </ExtraBody>
          <ExtraChevron data-extra-chevron>
            <ArrowRight size={ICON.lg} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
          </ExtraChevron>
        </StarterCard>
      </StarterRow>

      <ToolGrid onSelectTool={onSelectTool} />

      {/* 커뮤니티 대표 글 네 칸(2026-11-11). 글을 못 받으면 스스로 사라진다. */}
      <CommunityHighlights onSelect={onSelectCommunity} />

      <HomeDisclaimer>{copy.disclaimer}</HomeDisclaimer>
    </HomeStack>
  );
}
