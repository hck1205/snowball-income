import {
  Building2,
  ChartColumn,
  ChartPie,
  Coins,
  Flag,
  Globe,
  Landmark,
  Layers,
  LayoutGrid,
  LineChart,
  Rocket,
  TrendingUp,
  type LucideIcon
} from 'lucide-react';
import type { IconTileTone } from '@/components/common';

/**
 * 카테고리 → 글리프. 키는 `TICKER_CATEGORY_LABEL` 의 키다 — 빠뜨려도 폴백으로 조용히 그려진다.
 *
 * ⚠ 허브(`TickerHubPage.view.tsx`)·상세의 같은 이름 표와 **앞 일곱 칸의 값이 같다** — 허브에서 본 모양을
 *   이 화면에서 다시 만난다. 나머지 넷(국내 상장·섹터·레버리지·성장주)은 허브 표에 없어 거기서는 폴백이다.
 * 🔴 색이 유일한 채널이 되지 않게 하는 장치다 — 타일 옆에는 항상 묶음 이름이 글자로 선다.
 */
const CATEGORY_GLYPH: Record<string, LucideIcon> = {
  'dividend-growth': TrendingUp,
  'high-dividend': Coins,
  'covered-call': Layers,
  reit: Building2,
  international: Globe,
  'core-index': LineChart,
  'dividend-stock': Landmark,
  'korea-listed': Flag,
  sector: ChartPie,
  leveraged: ChartColumn,
  'growth-stock': Rocket
};

export const glyphForCategory = (categoryId: string): LucideIcon => CATEGORY_GLYPH[categoryId] ?? LayoutGrid;

const TONES: readonly IconTileTone[] = ['brand', 'accent', 'accentAlt', 'identity'];

/** 묶음마다 타일 색을 돌려 쓴다(장식). 같은 묶음은 어느 화면에서든 같은 색이 되도록 id 의 순서로 정한다. */
export const toneForCategory = (categoryId: string, order: readonly string[]): IconTileTone => {
  const index = order.indexOf(categoryId);
  return TONES[(index < 0 ? 0 : index) % TONES.length];
};
