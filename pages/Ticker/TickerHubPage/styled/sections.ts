import styled from '@emotion/styled';
import {
  CARD_RADIUS,
  appHeaderHeight,
  cardElevation,
  color,
  font,
  motion,
  radius,
  space,
  stickyCellTable,
  stickyColumn
} from '@/shared/styles';
import { CAT_COLORS, CAT_GROUP_1, CAT_GROUP_2, CAT_VAR, sectionSelector } from './tokens';

/* ── 카테고리 섹션 ────────────────────────────────────────────────────────── */

/**
 * 카테고리 블록.
 *
 * 🔴 `scroll-margin-top` 은 해시 앵커(`#high-dividend`)로 뛰어왔을 때 고정 헤더에 제목이 가리지
 * 않게 하는 값이다. 이 화면의 색인이 **해시 앵커**로 동작하므로 지우지 마라.
 *
 * ⚠ scroll-driven 리빌을 의도적으로 두지 않는다. 진입 진행도에 opacity 를 매면 아직 화면 아래쪽에
 * 있는 카테고리들이 흐릿하게 비쳐 "덜 그려진 화면"으로 읽힌다(2026-07-25 사용자 요청으로 제거).
 */
export const CategorySection = styled.section`
  ${CAT_VAR}: ${CAT_COLORS[0]};

  ${sectionSelector(CAT_GROUP_1)} {
    ${CAT_VAR}: ${CAT_COLORS[1]};
  }
  ${sectionSelector(CAT_GROUP_2)} {
    ${CAT_VAR}: ${CAT_COLORS[2]};
  }

  scroll-margin-top: calc(${appHeaderHeight} + ${space[4]});
  display: grid;
  gap: ${space[4]};
  min-width: 0;
`;

/**
 * 섹션 머리말 — **번호 + (필터 중일 때) 일치 비율**.
 *
 * 레일 색인의 번호와 같은 값이라 "이 라이브러리의 몇 번째 칸인지"를 말한다. 2026-12-14 개편에서
 * 가로 헤어라인을 걷었다 — 칸의 시작은 이제 제목 앞 아이콘 타일과 아래 카드가 말한다(선 대신 카드).
 */
export const SectionEyebrow = styled.p`
  margin: 0;
  display: flex;
  align-items: center;
  gap: ${space[2]};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.bold};
  color: ${color.textSecondary};
  ${font.numeric};

  > span:first-of-type {
    color: var(${CAT_VAR});
  }
`;

/**
 * 섹션 머리 — [아이콘 타일] [머리말 / 제목]. 공용 `SectionHeader` 와 같은 골격(타일 + 제목 20px대)을
 * 쓰되, 제목 옆 개수 칩과 머리말 번호 때문에 직접 조립한다(공용 부품의 title 은 텍스트 한 덩어리다).
 */
export const SectionHead = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  column-gap: ${space[3]};
  row-gap: 2px;
  min-width: 0;

  > span[aria-hidden] {
    grid-row: 1 / span 2;
  }
`;

/**
 * 카테고리 제목 — 섹션 제목 계단(20px → 넓은 화면 24px, BRIEF §2 "위계는 크기로").
 * 종전의 앞 글리프(잉크 보정이 필요한 맨 아이콘)는 아이콘 타일로 바뀌어 `SectionHead` 의 첫 칸에 선다.
 */
export const SectionHeading = styled.h2`
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space[2]};
  font-size: clamp(${font.size['2xl']}, 2vw, ${font.size['3xl']});
  font-weight: ${font.weight.extrabold};
  letter-spacing: -0.02em;
  line-height: ${font.leading.tight};
  color: ${color.text};
  word-break: keep-all;
`;

/**
 * 섹션 종목 수 — 값은 중립색이다(색은 칩의 테두리·앞 글리프 같은 크롬에만).
 *
 * 🔴 **잉크 보정(`iconOpticalAlign`)을 걸지 않는다**(2026-08-06 사용자 지시: 세로 가운데로 맞춰라).
 * 그 보정은 **글리프 전용**이다 — 선 아이콘은 자기 텍스트가 없어 라인박스 중심과 잉크 중심의
 * 어긋남을 스스로 못 메운다. 반면 이 칩은 **자기 글자를 가진 상자**라, 안쪽은 자기 라인박스가
 * 이미 가운데를 맞추고 바깥쪽은 부모의 `align-items: center` 가 상자를 맞춘다. 거기에 아이콘 보정을
 * 더하면 **두 번 보정**돼 칩만 3px 떠오른다(실측: 제목 중심 613 vs 칩 중심 610).
 *
 * ⚠ 제목 앞 표식은 2026-12-14 개편으로 아이콘 타일(자기 상자를 가진 면)이 됐다 — 역시 보정을 걸지 않는다.
 */
export const SectionCount = styled.span`
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  padding: 2px ${space[3]};
  border-radius: ${radius.pill};
  background: color-mix(in srgb, var(${CAT_VAR}) 12%, transparent);
  font-size: ${font.size.sm};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.snug};
  color: ${color.text};
  ${font.numeric};
`;

/**
 * 카테고리 안에 결과가 없을 때의 한 줄.
 *
 * 🔴 섹션 자체는 남는다 — 이 자리가 해시 앵커의 목적지라, 필터에 따라 섹션이 사라지면 색인 링크가
 * 조용히 아무 데도 못 간다. 초라해 보이지 않게 카드 한 장과 한 문장을 준다.
 * 2026-12-14 개편: 점선 상자 → 틴트 캔버스 위 흰 카드(BRIEF §1-5, 테두리 없는 카드).
 */
export const SectionEmpty = styled.p`
  margin: 0;
  padding: ${space[4]} ${space[5]};
  border-radius: ${CARD_RADIUS};
  ${cardElevation('base')}
  color: ${color.textSecondary};
  font-size: ${font.size.base};
`;

/**
 * "시뮬레이터에서 계산되는 종목" 표 — 소개 글이 없는 프리셋 목록(2026-08-15).
 *
 * 🔴 카드 격자가 아니라 **표**다. 카드는 "골라 보라"는 초대인데 이 종목들에는 읽을 상세가 없다 —
 * 눌러도 갈 곳이 없는 카드를 수백 개 세우면 격자 전체의 의미가 흐려진다. 표는 "여기 있다"만 말한다.
 */
export const SimulatorOnlySection = styled.section`
  display: grid;
  gap: ${space[3]};
  min-width: 0;
  margin-top: clamp(40px, 6vw, 64px);
`;

export const SimulatorOnlyNote = styled.p`
  margin: 0;
  max-width: 68ch;
  color: ${color.textSecondary};
  font-size: ${font.size.base};
  line-height: ${font.leading.relaxed};
`;

/**
 * 🔴 **티커 열은 가로로 미는 동안 제자리에 남는다**(2026-08-17 사용자 요청). 위 카테고리 표
 * (`TickerTable`)가 이미 같은 처방을 쓰고 있고, 이 표만 안 붙어 있어서 좁은 화면(390px 실측:
 * 상자 366 · 표 529)에서 배당률·지급 주기를 보려고 밀면 **그게 누구 것인지**가 화면 밖으로
 * 사라졌다. 좁은 폭에서 지켜야 할 열은 숫자가 아니라 그 행의 이름이다.
 *
 * ⚠ `border-collapse: separate`(=`stickyCellTable`)가 **전제**다 — collapse 인 표의 셀에는
 *   Chrome 이 sticky 를 아예 적용하지 않는다(scrollAffordance.ts 주석). 줄 사이 선은 이미
 *   `th, td` 의 `border-bottom` 이 지고 있어 옮길 것이 없었다.
 * ⚠ 면색은 이 표 **뒤에 있는 것**(지면 = bg)이다. 카드 위가 아니라 지면 위에 서는 표라,
 *   공용 기본값(surface)을 쓰면 고정 열만 밝은 띠로 남는다 — `TableTickerCell` 과 같은 판단.
 */
export const SimulatorOnlyTable = styled.table`
  width: 100%;
  ${stickyCellTable}
  font-size: ${font.size.sm};

  th,
  td {
    padding: ${space[3]} ${space[4]};
    border-bottom: 1px solid ${color.border};
    text-align: left;
    white-space: nowrap;
  }

  th {
    /* 정렬 버튼이 자기 패딩을 대신 진다 — 칸에 두 겹으로 주면 누를 수 있는 폭이 그만큼 줄어든다. */
    padding: 0;
    background: ${color.surfaceMuted};
    color: ${color.textSecondary};
    font-weight: ${font.weight.bold};
    font-size: ${font.size.xs};
  }

  tbody tr:last-of-type td {
    border-bottom: none;
  }

  /* 숫자 열은 오른쪽 정렬 + 자릿수 고정 — 세로로 훑을 때 자리가 흔들리지 않는다. */
  td:nth-of-type(3),
  th:nth-of-type(3) {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  /* 머리와 값이 같은 축에 서야 한다 — 칸은 우측정렬인데 버튼이 좌측이면 열이 어긋나 보인다. */
  th:nth-of-type(3) button {
    justify-content: flex-end;
  }

  th:first-of-type,
  td:first-of-type {
    ${stickyColumn('0', true)}
    background: ${color.surface};
  }

  td:first-of-type {
    font-weight: ${font.weight.bold};
  }
`;

/**
 * 시뮬레이터 전용 표의 **정렬 버튼 = 열 머리 전체**(2026-08-17 사용자 요청).
 *
 * 🔴 작은 화살표만 누르게 하면 손가락으로 못 맞춘다 — 배당 목록 표(`SortButton`)가 같은 이유로
 * 같은 모양을 쓴다. 두 표에서 같은 손짓이 같게 동작하는 것이 이 복제의 값이다.
 * ⚠ 활성 표시를 색으로만 하지 않는다 — 옆의 글리프가 방향을 함께 말하고, `aria-sort` 가
 *   보조기술에 같은 사실을 전달한다(뷰가 건다). 색 단독 채널은 이 레포가 반복해서 금지해 온 것이다.
 */
export const SimulatorOnlySortButton = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${space[1]};
  width: 100%;
  min-height: 44px;
  padding: ${space[2]} ${space[4]};
  border: 0;
  background: none;
  cursor: pointer;
  color: ${({ $active }) => ($active ? color.text : color.textMuted)};
  font: inherit;
  letter-spacing: inherit;
  transition: color ${motion.fast} ${motion.ease};

  &:hover {
    color: ${color.text};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: -2px;
  }
`;

/** 정렬 방향 글리프. 비활성 열에서도 자리를 차지해 열 폭이 누를 때마다 흔들리지 않는다. */
export const SimulatorOnlySortGlyph = styled.span<{ $active: boolean }>`
  width: 10px;
  text-align: center;
  font-size: ${font.size['2xs']};
  opacity: ${({ $active }) => ($active ? 1 : 0.35)};
`;
