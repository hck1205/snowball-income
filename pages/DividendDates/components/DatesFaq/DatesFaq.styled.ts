import styled from '@emotion/styled';
import { color, font, space } from '@/shared/styles';

/** 질문 한 줄 — 절 제목(h2) 아래 단계. */
export const Question = styled.h3`
  margin: 0 0 ${space[1]};
  font-size: ${font.size.base};
  font-weight: ${font.weight.semibold};
`;

export const Answer = styled.p`
  margin: 0;
  font-size: ${font.size.md};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
`;
