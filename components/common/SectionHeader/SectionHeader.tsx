import type { SectionHeaderProps } from './SectionHeader.types';
import {
  SectionHeaderAction,
  SectionHeaderDescription,
  SectionHeaderRoot,
  SectionHeaderText,
  SectionHeaderTitle
} from './SectionHeader.styled';

/**
 * 섹션 머리 — [아이콘] 제목 · 한 줄 설명 · [오른쪽 행동] (2026-12-13 개편).
 *
 * 카드 **바깥**에서 카드 묶음에 이름을 붙이는 자리다(캔버스 위의 글줄). 카드 안 제목은 `Card` 의
 * `title` 을 쓴다. 밑줄·색 띠가 없다 — 위계는 크기(20px)와 굵기만으로 만든다.
 */
export default function SectionHeader({
  title,
  titleAs = 'h2',
  description,
  icon,
  action,
  titleId,
  className
}: SectionHeaderProps) {
  return (
    <SectionHeaderRoot className={className}>
      {icon}
      <SectionHeaderText>
        <SectionHeaderTitle as={titleAs} id={titleId}>
          {title}
        </SectionHeaderTitle>
        {description ? <SectionHeaderDescription>{description}</SectionHeaderDescription> : null}
      </SectionHeaderText>
      {action ? <SectionHeaderAction>{action}</SectionHeaderAction> : null}
    </SectionHeaderRoot>
  );
}
