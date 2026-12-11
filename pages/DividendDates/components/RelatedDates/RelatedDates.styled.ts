import styled from '@emotion/styled';
import { space } from '@/shared/styles';

/** 관련 일정 링크 줄 — 좁은 폭에서는 접힌다. */
export const Links = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${space[3]};
`;
