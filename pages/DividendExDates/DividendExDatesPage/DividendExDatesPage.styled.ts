import styled from '@emotion/styled';
import { color, font, space } from '@/shared/styles';

/** 배당락일 지면의 바깥 틀 — 미국 증시 안내 지면(`GuideStack`)과 같은 읽는 폭 880px. */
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

export const Empty = styled.p`
  margin: 0;
  color: ${color.textSecondary};
`;

export const Note = styled.p`
  margin: 0;
  font-size: ${font.size.md};
  color: ${color.textSecondary};
`;

export const Related = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${space[3]};
`;
