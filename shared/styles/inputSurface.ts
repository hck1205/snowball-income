import { CONTROL_HEIGHT, color, font, motion, radius, space } from './tokens';

/**
 * **입력칸의 면** — 한 줄 텍스트 입력이 공유하는 css 조각.
 *
 * ## 왜 shared 로 올라왔나 (2026-08-08)
 *
 * 원래 `LedgerFormModal.styled.ts` 안의 `const inputSurface` 였다. 검색되는 제안 입력
 * (`components/common/ComboBox`)을 만들면서 **같은 폼 안에 나란히 서는 두 입력**이 서로 다른
 * 파일의 스타일을 쓰게 됐고, 그러면 한쪽만 고쳐지는 순간 높이·테두리·포커스링이 갈린다.
 * 같은 줄에 서는 컨트롤끼리 면이 다르면 눈에 바로 보이는 결함이라 조각을 공유한다.
 *
 * ⚠ 이것은 **면만** 정한다 — 폭·격자 배치는 쓰는 쪽이 정한다.
 * 🔴 높이 48px 은 터치 목표다(2026-12-13 개편에서 44 → 48). 줄이지 마라.
 */
/**
 * **컨트롤 면(채움형)** — 입력칸·셀렉트·콤보박스가 공유하는 면·경계·상태(2026-12-13 개편).
 *
 * 토스류 금융 앱의 입력칸처럼 **옅게 가라앉은 면**으로 "여기에 쓴다"를 말한다. 굵은 테두리(구
 * `border-strong` 3:1) 대신 면 차이 + 헤어라인이고, 포커스에서는 면이 카드색으로 올라오며 브랜드
 * 테두리가 켜진다(전역 포커스 링은 그대로 함께 그려진다 — globalStyles).
 *
 * 높이·패딩·글자 크기는 소비처가 정한다 — 이 조각은 **면과 상태만** 갖는다.
 */
export const fieldSurface = `
  border: 1px solid ${color.border};
  border-radius: ${radius.md};
  background-color: ${color.surfaceSunken};
  color: ${color.text};
  transition: border-color ${motion.fast} ${motion.ease}, background-color ${motion.fast} ${motion.ease},
    box-shadow ${motion.fast} ${motion.ease};

  &:hover:not(:disabled):not(:focus) {
    border-color: ${color.brandBorder};
  }

  &:focus {
    border-color: ${color.brand};
    background-color: ${color.surface};
  }

  &:disabled {
    background-color: ${color.surfaceSunken};
    color: ${color.textMuted};
    opacity: 0.7;
    cursor: not-allowed;
  }

  &[aria-invalid='true'] {
    border-color: ${color.danger};
  }
`;

export const inputSurface = `
  width: 100%;
  min-width: 0;
  height: ${CONTROL_HEIGHT.lg};
  padding: 0 ${space[4]};
  ${fieldSurface}
  font-family: inherit;
  font-size: ${font.size.base};

  &::placeholder {
    color: ${color.textMuted};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }

  &[aria-invalid='true'] {
    border-color: ${color.danger};
  }
`;
