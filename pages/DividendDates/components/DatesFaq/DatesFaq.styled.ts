import styled from '@emotion/styled';
import { color, font, media, radius, space } from '@/shared/styles';

export const HeadRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${space[3]};
`;

/** 질문 묶음 — 넓은 폭은 2열 타일, 좁은 폭은 1열. 카드 안이라 칸은 테두리 없는 면이다. */
export const FaqList = styled.div`
  display: grid;
  gap: ${space[3]};

  ${media.up('tablet')} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const FaqItem = styled.div`
  display: grid;
  align-content: start;
  gap: ${space[2]};
  padding: ${space[4]};
  border-radius: ${radius.md};
  background: ${color.surfaceMuted};
`;

/** 질문 한 줄 — 절 제목(h2) 아래 단계. */
export const Question = styled.h3`
  margin: 0;
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  color: ${color.text};
`;

export const Answer = styled.p`
  margin: 0;
  font-size: ${font.size.sm};
  line-height: ${font.leading.relaxed};
  color: ${color.textSecondary};
`;
