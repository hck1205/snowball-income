import styled from '@emotion/styled';
import { CONTROL_HEIGHT, color, fieldSurface, font, media, motion, radius, space } from '@/shared/styles';

/* ── 조건 칩·정렬·보기 ────────────────────────────────────────────────────── */

export const FilterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space[2]};
  min-width: 0;
`;

/**
 * 칩 묶음 앞에 서는 축 이름("배당률" · "지급").
 *
 * 🔴 **화면에 보이는 라벨이다.** 종전에는 축 이름이 `aria-label` 로만 있어서, 눈으로 보는 사람은
 * 칩 글자만으로 축을 추측해야 했다("전체 · 매월 · 분기"가 무엇의 전체인가). 조건 바가 좁은 화면에서
 * 가로로 미는 한 줄이 되면(`ControlTrack`) 그 추측은 더 어려워진다 — 축 이름이 트랙의 이정표다.
 * ⚠ `id` 를 받아 묶음의 `aria-labelledby` 가 이 글자를 가리킨다(같은 말을 두 벌로 적지 않는다).
 */
export const ChipGroupLabel = styled.span`
  flex: none;
  color: ${color.textSecondary};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.bold};
  white-space: nowrap;
`;

/**
 * 조건 칩(배당률 · 지급 주기) — **pill**, 눌린 칩은 브랜드 채움(2026-12-14 개편, FOUNDATION §1 "탭·칩").
 *
 * 상태는 색만으로 말하지 않는다 — 버튼의 `aria-pressed` 와 글자 무게가 함께 말한다.
 * 높이는 `CONTROL_HEIGHT.md`(40px)이고, 거친 포인터(손가락)에서는 44px 로 키운다.
 */
export const FrequencyChip = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: ${CONTROL_HEIGHT.md};
  padding: 0 ${space[4]};
  border-radius: ${radius.pill};
  cursor: pointer;
  background: ${({ $active }) => ($active ? color.brand : color.surfaceMuted)};
  border: 1px solid transparent;
  color: ${({ $active }) => ($active ? color.onBrand : color.textSecondary)};
  font-size: ${font.size.sm};
  font-weight: ${({ $active }) => ($active ? font.weight.bold : font.weight.semibold)};
  white-space: nowrap;
  transition: background ${motion.fast} ${motion.ease}, color ${motion.fast} ${motion.ease};

  &:hover {
    background: ${({ $active }) => ($active ? color.brandHover : color.surfaceHover)};
    color: ${({ $active }) => ($active ? color.onBrand : color.text)};
  }

  @media (pointer: coarse) {
    min-height: 44px;
  }

  /* 좁은 화면의 조건 바는 캔버스(bg) 위라 꺼진 칩의 muted 면이 묻힌다 — 흰 면으로 띄운다. */
  ${media.down('layout')} {
    background: ${({ $active }) => ($active ? color.brand : color.surface)};
  }
`;

/** 정렬 셀렉트. 네이티브 `select` 라 모바일에서 OS 피커가 뜬다(직접 만든 드롭다운보다 낫다). 면은 공용 채움형. */
export const SortSelect = styled.select`
  ${fieldSurface}
  min-width: 0;
  flex: 1 1 auto;
  height: ${CONTROL_HEIGHT.md};
  padding: 0 ${space[3]};
  color: ${color.text};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  cursor: pointer;

  @media (pointer: coarse) {
    height: 44px;
  }
`;

/**
 * 보기 전환(격자 ⇄ 표) — 이 화면에서 **밀도를 사용자가 고르는** 장치.
 *
 * 카드 격자는 처음 훑을 때 좋고, 표는 27종을 배당률·운용보수로 **비교할 때** 좋다. 둘 중 하나만
 * 두면 반대편 목적이 항상 손해를 본다. 트랙·활성 조각 모두 중립 면이다(예산 0 소모).
 */
export const ViewToggle = styled.div`
  display: inline-flex;
  flex: 0 0 auto;
  padding: 3px;
  gap: 2px;
  border-radius: ${radius.pill};
  background: ${color.surfaceMuted};
`;

export const ViewToggleButton = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: calc(${CONTROL_HEIGHT.md} - 6px);
  padding: 0 ${space[3]};
  border: none;
  border-radius: ${radius.pill};
  cursor: pointer;
  background: ${({ $active }) => ($active ? color.surface : 'transparent')};
  color: ${({ $active }) => ($active ? color.text : color.textSecondary)};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  box-shadow: ${({ $active }) => ($active ? `0 1px 2px color-mix(in srgb, ${color.text} 12%, transparent)` : 'none')};
  transition: background ${motion.fast} ${motion.ease}, color ${motion.fast} ${motion.ease};

  &:hover {
    color: ${color.text};
  }

  @media (pointer: coarse) {
    min-height: 38px;
  }
`;
