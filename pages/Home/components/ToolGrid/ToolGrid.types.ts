import type { LucideIcon } from 'lucide-react';
import type { IconTileTone } from '@/components/common';

export type ToolGridProps = {
  /** 도구 타일을 누른 순간 — **계측 전용**(이동은 타일의 `Link` 가 한다). 인자는 목적지 경로. */
  onSelectTool?: (to: string) => void;
};

/** 타일 한 장. 이름·아이콘은 내비 정본(`buildNavTree()`)에서 온다. */
export type ToolTileModel = {
  to: string;
  label: string;
  Icon: LucideIcon;
  tone: IconTileTone;
  description: string;
};
