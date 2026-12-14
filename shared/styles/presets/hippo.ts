/* -------------------------------------------------------------------------- */
/* hippo — 기본 프리셋. 마스코트(보라 하마)와 같은 축의 바이올렛 + 민트            */
/* -------------------------------------------------------------------------- */

import type { ThemeTokens } from '../semantic';
import { chartSeriesTokens, type ChartSeries } from './chartSeriesTokens';
import { buildAuroraGradient, buildDuotoneGradient } from './gradients';
import { COMMON_DARK, COMMON_LIGHT } from './sharedTokens';

/**
 * 시리즈 0 = 브랜드 바이올렛. 나머지는 grape 세트(라이트·다크 카드 양쪽 3:1 + 쌍별 ΔE ≥ 20 검증본)를
 * 그대로 쓴다 — 차트는 캔버스라 테마별로 색을 못 바꾸므로 한 세트가 양쪽을 만족해야 한다.
 */
const HIPPO_CHART_SERIES: ChartSeries = [
  '#7a53da',
  '#c26d22',
  '#47955e',
  '#cf5f7d',
  '#1f7ba5',
  '#9a7b14',
  '#9c4f92',
  '#6b7785'
];

/**
 * **틴트 캔버스 위의 흰 카드**(2026-12-13 UI/UX 개편, docs/redesign/BRIEF.md §2).
 *
 * 다른 8프리셋과 계약이 다른 점은 딱 하나다 — `bg` 가 `surface` 와 **다르다**.
 * 그래서 카드를 세우는 채널이 헤어라인이 아니라 **면 차이**(+ 아주 옅은 그림자)이고,
 * `card-border` 는 투명 · `card-shadow` 는 옅은 1단이다(나머지 프리셋은 그 반대 —
 * sharedTokens.ts 의 CARD_OUTLINE 주석).
 *
 * - brand  : 바이올렛(마스코트와 같은 hue). 흰 라벨 4.5:1 이상인 가장 선명한 지점.
 * - accent : 민트/틸 — 성장·복리·달성 크롬. 숫자에 금지(DESIGN.md §1).
 * - accent-alt : 그린 — 목표·추천.
 */
export const HIPPO_LIGHT: ThemeTokens = {
  /* 🔴 캔버스 ≠ 카드. 아주 옅은 라벤더 그레이 위에 흰 카드가 뜬다. */
  bg: '#f5f4fa',
  surface: '#ffffff',
  'surface-raised': '#ffffff',
  /* 카드 '안'의 타일·입력칸 면. 공통 data-positive 가 이 위에서 4.5:1 을 지켜야 해 더 어둡게 못 내린다. */
  'surface-muted': '#f8f7fc',
  'surface-sunken': '#f1eff8',
  'surface-hover': '#f1edfc',

  /* 옅게 — 이 프리셋에서 경계선은 주역이 아니라 구분선이다. */
  border: '#e7e4f0',
  'border-strong': '#847e9c',

  text: '#1a1630',
  'text-secondary': '#4a4562',
  'text-muted': '#625d7a',
  'text-inverse': '#ffffff',

  brand: '#6a3df0',
  'brand-hover': '#5a2fd6',
  'brand-subtle': '#f1ecff',
  'brand-subtle-hover': '#e5dcff',
  'brand-border': '#cfc0fb',
  'brand-text': '#5a2fd6',
  'on-brand': '#ffffff',

  /* 민트/틸 */
  accent: '#0c9d8a',
  'accent-text': '#08705f',
  'accent-subtle': '#e2f7f2',
  'accent-border': '#a3dfd3',
  /* 그린 */
  'accent-alt': '#2ba24c',
  'accent-alt-text': '#157535',
  'accent-alt-subtle': '#e7f6ea',
  'accent-alt-border': '#aadcb6',

  ...COMMON_LIGHT,

  /* 이 프리셋만 카드를 면 차이 + 옅은 그림자로 세운다(테두리 없음). */
  'card-border': 'transparent',
  'card-shadow': '0 1px 2px rgba(31, 23, 64, 0.04), 0 4px 16px rgba(31, 23, 64, 0.04)',

  overlay: 'rgba(22, 17, 44, 0.48)',
  'focus-ring': '#6a3df0',
  'focus-shadow': 'rgba(106, 61, 240, 0.24)',

  'shadow-1': '0 1px 2px rgba(31, 23, 64, 0.04), 0 4px 16px rgba(31, 23, 64, 0.04)',
  'shadow-2': '0 2px 4px rgba(31, 23, 64, 0.04), 0 10px 28px rgba(31, 23, 64, 0.09)',
  'shadow-3': '0 4px 12px rgba(31, 23, 64, 0.08), 0 20px 48px rgba(31, 23, 64, 0.16)',

  'ribbon-stop-1': '#6a3df0',
  /* 리본의 틸은 accent 보다 한 단 어둡다 — brand-subtle·progress-track 위 3:1(accent 는 2.8~2.9). */
  'ribbon-stop-2': '#0a8573',
  'ribbon-stop-3': '#4b62ee',
  'cta-stop-1': '#6a3df0',
  'cta-stop-2': '#6236e4',
  'cta-stop-3': '#5a2fd6',
  'progress-track': '#ebe8f6',

  'gradient-aurora': buildAuroraGradient(['#6a3df0', '#0a8573', '#4b62ee']),
  'gradient-cta': buildDuotoneGradient('#6a3df0', '#5a2fd6'),
  /* 히어로 면 — 단색(= surface / surface-muted). contrast.test.ts 가 잠근다. */
  'gradient-hero': '#ffffff',
  'gradient-hero-soft': '#f8f7fc',
  'bg-glow': '#f5f4fa',
  'surface-glass': 'rgba(255, 255, 255, 0.84)',
  'surface-glass-fallback': '#ffffff',

  'chart-axis-line': '#dcd8ea',
  'chart-split-line': '#ebe8f6',
  'chart-label': '#4a4562',
  'chart-slice-border': '#ffffff',

  ...chartSeriesTokens(HIPPO_CHART_SERIES),

  'picker-filter': 'none'
};

/**
 * 다크 — 위계는 면 밝기가 만든다(bg < sunken < surface < muted < raised).
 * brand 는 흰 라벨 4.5:1 과 surface 위 3:1 을 동시에 만족하는 좁은 띠에 있다 — 더 밝게도 어둡게도 못 간다.
 */
export const HIPPO_DARK: ThemeTokens = {
  bg: '#131120',
  surface: '#1e1b30',
  'surface-raised': '#2a2641',
  'surface-muted': '#242138',
  'surface-sunken': '#181627',
  'surface-hover': '#322d4d',

  border: '#343050',
  'border-strong': '#787399',

  text: '#eeecf8',
  'text-secondary': '#b8b3d0',
  'text-muted': '#9c97b8',
  'text-inverse': '#131120',

  brand: '#7a53da',
  'brand-hover': '#8f6cf0',
  'brand-subtle': '#2a2152',
  'brand-subtle-hover': '#342a64',
  'brand-border': '#4c4088',
  'brand-text': '#c0b0f8',
  'on-brand': '#ffffff',

  accent: '#3dd6bd',
  'accent-text': '#3dd6bd',
  'accent-subtle': '#12302c',
  'accent-border': '#1f5a50',
  'accent-alt': '#74e08a',
  'accent-alt-text': '#74e08a',
  'accent-alt-subtle': '#17291d',
  'accent-alt-border': '#2c5a3a',

  ...COMMON_DARK,

  /* 다크에서는 그림자가 보이지 않는다 — 면 밝기(surface > bg)가 카드를 세운다. */
  'card-border': 'transparent',
  'card-shadow': 'none',

  overlay: 'rgba(8, 6, 18, 0.7)',
  'focus-ring': '#c0b0f8',
  'focus-shadow': 'rgba(192, 176, 248, 0.3)',

  'shadow-1': '0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 3px rgba(0, 0, 0, 0.24)',
  'shadow-2': '0 2px 4px rgba(0, 0, 0, 0.32), 0 4px 12px rgba(0, 0, 0, 0.36)',
  'shadow-3': '0 2px 6px rgba(0, 0, 0, 0.36), 0 12px 32px rgba(0, 0, 0, 0.48)',

  'ribbon-stop-1': '#a184f2',
  'ribbon-stop-2': '#3dd6bd',
  'ribbon-stop-3': '#8f9bff',
  'cta-stop-1': '#7a53da',
  'cta-stop-2': '#714cd0',
  'cta-stop-3': '#6845c6',
  'progress-track': '#181627',

  'gradient-aurora': buildAuroraGradient(['#a184f2', '#3dd6bd', '#8f9bff']),
  'gradient-cta': buildDuotoneGradient('#7a53da', '#6845c6'),
  'gradient-hero': '#1e1b30',
  'gradient-hero-soft': '#242138',
  'bg-glow': '#131120',
  'surface-glass': 'rgba(42, 38, 65, 0.86)',
  'surface-glass-fallback': '#2a2641',

  'chart-axis-line': '#3e3960',
  'chart-split-line': '#2a2641',
  'chart-label': '#b8b3d0',
  'chart-slice-border': '#1e1b30',

  ...chartSeriesTokens(HIPPO_CHART_SERIES),

  'picker-filter': 'invert(0.86)'
};
