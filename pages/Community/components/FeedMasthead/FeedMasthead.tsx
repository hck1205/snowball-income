import { IconTile } from '@/components/common';
import type { FeedMastheadProps } from './FeedMasthead.types';
import {
  MastheadAction,
  MastheadBody,
  MastheadEyebrow,
  MastheadHead,
  MastheadLead,
  MastheadRoot,
  MastheadTitle
} from './FeedMasthead.styled';

/**
 * 커뮤니티 목록의 머리 — [아이콘 타일] 소제목 / 제목 / 리드 + 주 행동.
 *
 * 2026-12-14 개편(docs/redesign/BRIEF.md §3 PageHero): 네이비 반전 상자와 금색 소제목을 걷고
 * **상자 없는 머리**로 바꿨다 — 아이콘 타일 44px + 제목 28px(모바일 24px) + 한 줄 설명 + 행동.
 *
 * 주 행동(글쓰기)이 여기 있는 이유: 앱 헤더에 두면 "무엇을 쓰는지"의 문맥이 없고
 * (2026-07-31 결정), 컨트롤 줄에 두면 정렬·뷰 토글과 폭을 다툰다.
 * 🔴 1023px 이하에서는 **같은 버튼이** 화면 오른쪽 아래 탭바 위에 뜬다(글쓰기 FAB, BRIEF §4).
 *   버튼을 하나 더 그리지 않고 같은 요소의 위치만 바꾼다 — 둘을 그리면 같은 이름의 버튼이 두 개가 된다.
 */
export default function FeedMasthead({
  eyebrow,
  title,
  lead,
  titleAs = 'h1',
  icon,
  iconTone = 'brand',
  actionLabel,
  actionIcon,
  onAction
}: FeedMastheadProps) {
  return (
    <MastheadRoot>
      <MastheadHead>
        {icon ? <IconTile tone={iconTone}>{icon}</IconTile> : null}
        <MastheadBody>
          <MastheadEyebrow>{eyebrow}</MastheadEyebrow>
          <MastheadTitle as={titleAs}>{title}</MastheadTitle>
        </MastheadBody>
        {/* 라벨과 핸들러가 **둘 다** 있을 때만 선다 — 한쪽만 준 호출부는 버튼을 얻지 못한다. */}
        {actionLabel && onAction ? (
          <MastheadAction type="button" onClick={onAction}>
            {actionIcon}
            {actionLabel}
          </MastheadAction>
        ) : null}
      </MastheadHead>
      <MastheadLead>{lead}</MastheadLead>
    </MastheadRoot>
  );
}
