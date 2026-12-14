import styled from '@emotion/styled';
import { space } from '@/shared/styles';

/* 제목은 공용 SectionHeader 가 그린다(2026-12-14 개편) — 여기는 간격만 갖는다. */
export const RelatedSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space[4]};
  margin-top: ${space[6]};
`;
