import type { PostCategory } from '@/shared/lib/supabase';
import { color } from '@/shared/styles';

/**
 * 게시판 분류별 색(2026-12-14 개편) — 분류 칩(BoardCategoryFilter)과 목록 행의 분류 배지(PostFeedRow)가
 * **같은 표**를 쓴다. 칩에서 본 색이 행에서 그대로 보여야 "이 글이 어느 분류인가"를 다시 배우지 않는다.
 *
 * 🔴 색은 보조 채널이다 — 배지·칩에는 언제나 분류 낱말이 함께 선다(색 단독 금지).
 * 새 색 토큰을 만들지 않고 기존 의미 색을 나눠 쓴다. 노랑·골드 계열(warning)은 쓰지 않는다.
 * `ink` 는 점·알파 틴트의 바탕색, `text` 는 그 틴트 위 글자색(대비 검증된 *Text 토큰)이다.
 */
export type CategoryToneSpec = { readonly ink: string; readonly text: string };

const NEUTRAL: CategoryToneSpec = { ink: color.textSecondary, text: color.textSecondary };

export const CATEGORY_TONE: Record<PostCategory, CategoryToneSpec> = {
  free: NEUTRAL,
  question: { ink: color.accentAlt, text: color.accentAltText },
  insight: { ink: color.accent, text: color.accentText },
  suggestion: NEUTRAL,
  notice: { ink: color.brand, text: color.brandText },
  news: { ink: color.identity, text: color.identityText }
};

/** 캔버스·흰 카드 어느 위에서도 보이는 알파 틴트(불투명 subtle 토큰은 틴트 캔버스 위에서 사라진다 — FOUNDATION 4장). */
export const categoryTint = (category: PostCategory, percent = 12): string =>
  `color-mix(in srgb, ${CATEGORY_TONE[category].ink} ${percent}%, transparent)`;
