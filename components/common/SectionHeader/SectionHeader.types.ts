import type { ReactNode } from 'react';

export type SectionHeaderProps = {
  /** 섹션 제목(20px). */
  title: ReactNode;
  /** 헤딩 레벨. 기본 `h2` — 카드 안의 소제목이면 `h3`. */
  titleAs?: 'h2' | 'h3' | 'h4';
  /** 제목 아래 한 줄 설명(14px 보조색). */
  description?: ReactNode;
  /** 제목 앞 장식(보통 `IconTile size="sm"`). */
  icon?: ReactNode;
  /** 오른쪽 끝 행동(예: "전체 보기" 링크·작은 버튼). 좁은 폭에서도 제목 줄에 남는다. */
  action?: ReactNode;
  /** 제목 요소의 id — 섹션에 `aria-labelledby` 로 묶을 때. */
  titleId?: string;
  className?: string;
};
