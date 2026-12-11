import styled from '@emotion/styled';
import { color, font, space } from '@/shared/styles';

/** 비교 지면의 바깥 틀 — 배당 날짜 지면과 같은 읽는 폭 880px. */
export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space[5]};
  width: 100%;
  max-width: 880px;
  margin: 0 auto;
  padding-bottom: ${space[7]};
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space[3]};
`;

export const SectionHead = styled.h2`
  margin: 0;
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
`;

export const Paragraph = styled.p`
  margin: 0;
  line-height: ${font.leading.normal};
`;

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

export const Note = styled.p`
  margin: 0;
  font-size: ${font.size.md};
  color: ${color.textSecondary};
`;

/** 관련 페이지 링크 줄 — 좁은 폭에서는 접힌다. */
export const Links = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${space[3]};
  margin: 0;
  padding: 0;
  list-style: none;
`;
