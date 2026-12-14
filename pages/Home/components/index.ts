/** 첫 화면(`/`) 전용 부품. 다른 화면이 쓰기 시작하면 `components/` 로 승격을 검토한다. */
export { GoalPicker, buildGoalAssumptions, buildGoalCards } from './GoalPicker';
export type { GoalCardModel, GoalPickerProps, GoalPreview } from './GoalPicker';
export {
  QUICK_CALC_DEFAULT_GOAL,
  QUICK_CALC_DEFAULT_MONTHLY,
  QUICK_CALC_MONTHLY_PRESETS,
  QuickCalc,
  buildQuickCalcResult,
  clampMonthly,
  stepMonthly
} from './QuickCalc';
export type { QuickCalcProps, QuickCalcResult } from './QuickCalc';
export { ToolGrid, buildHomeTools } from './ToolGrid';
export type { ToolGridProps, ToolTileModel } from './ToolGrid';
export { CommunityHighlights, fetchHighlightRows, pickHighlights } from './CommunityHighlights';
export type { HighlightCard, HighlightRow, HighlightSlotId } from './CommunityHighlights';
