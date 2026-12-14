import styled from '@emotion/styled';
import { color, font, space } from '@/shared/styles';

export const SectionHeaderRoot = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[3]};
  min-width: 0;
`;

export const SectionHeaderText = styled.div`
  display: grid;
  gap: 2px;
  flex: 1 1 auto;
  min-width: 0;
`;

/* 섹션 제목 20px · 본문 서체 800 (docs/redesign/BRIEF.md §2 "위계는 크기로"). */
export const SectionHeaderTitle = styled.h2`
  margin: 0;
  color: ${color.text};
  font-size: ${font.size['2xl']};
  font-weight: ${font.weight.extrabold};
  line-height: ${font.leading.tight};
  letter-spacing: -0.02em;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

export const SectionHeaderDescription = styled.p`
  margin: 0;
  color: ${color.textSecondary};
  font-size: ${font.size.sm};
  line-height: ${font.leading.normal};
`;

export const SectionHeaderAction = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[2]};
  flex: 0 0 auto;
`;
