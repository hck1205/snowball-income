import styled from '@emotion/styled';
import { color, font, media, space } from '@/shared/styles';

/* ── 페이지 뼈대 · 섹션 머리 ──────────────────────────────────────────────── */

export const Stack = styled.div`
  display: grid;
  gap: clamp(24px, 3.6vw, 40px);
  min-width: 0;
`;

/*
 * 섹션 머리는 공용 SectionHeader(아이콘 타일 + 제목 20px + 한 줄 설명 + 오른쪽 행동)가 그린다(2026-12-14 개편).
 * 종전의 밑줄 한 선 · 왼쪽 축 귀(3px) · display 서체 제목은 걷었다 — 색 포인트는 아이콘 타일이 맡는다.
 */

/**
 * 섹션 머리 + 오른쪽 컨트롤(합산 정렬 토글). 공용 머리의 action 슬롯은 좁은 폭에서도 옆에 붙어 제목을
 * 세 줄로 꺾었다(390px 실측) — 그래서 형제로 두고 640px 이하에서는 머리 아래 줄로 내린다.
 */
export const SectionHeadRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${space[3]};
  min-width: 0;

  > :first-of-type {
    flex: 1 1 auto;
    min-width: 0;
  }

  ${media.down('mobileWide')} {
    flex-direction: column;
    align-items: stretch;
  }
`;

/**
 * 블록 위의 **작은 표제**. 대문자 라벨 대신 자간을 벌린 한글 짧은 말로 쓴다 —
 * 본문(14px)과 제목(24px) 사이가 비면 위계가 두 단으로만 읽히는데, 이 11px 자간 라벨이
 * 세 번째 단을 만들어 준다.
 */
export const Eyebrow = styled.p`
  margin: 0;
  color: ${color.textMuted};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.bold};
  letter-spacing: 0.14em;
`;
