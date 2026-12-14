import type { ReactNode } from 'react';

export type DatesSummaryItem = {
  /** 눌렀을 때 내려갈 절의 id. */
  readonly targetId: string;
  readonly title: string;
  readonly count: number;
  /** 장식 아이콘(IconTile 안에 들어간다). */
  readonly icon: ReactNode;
};

export type DatesSummaryProps = {
  readonly items: readonly DatesSummaryItem[];
};
