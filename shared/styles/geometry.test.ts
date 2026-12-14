// @vitest-environment node — DOM 을 쓰지 않는 순수 테스트 (기준: vitest.config.ts)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import {
  CARD_RADIUS,
  DATA_RADIUS,
  DATA_SURFACE,
  PICK,
  PICK_RADIUS,
  brandPanel,
  cardElevation,
  colorCap,
  pickLift,
  topRail
} from './index';

/**
 * **면의 종류(SurfaceKind) 기하 계약.**
 *
 * 이 파일이 지키는 것은 셋이다.
 *  1. brand 면과 data 면의 패딩 대역이 **두 곳에 적혀 갈리지 않는가**(공용 Card 와 토큰).
 *  2. 레일 캡이 `tintscan` 의 면 하한(높이 8px) **아래**에 남아 있는가 — 여기가 예산의 생사다.
 *  3. 금색이 `brandPanel()` 밖으로 새지 않는가.
 */
const REPO_ROOT = resolve(__dirname, '../..');

const read = (path: string): string => readFileSync(join(REPO_ROOT, path), 'utf-8');

/** `clamp(a, b, c)` 의 하한·상한을 px 숫자로 뽑는다. */
const clampBounds = (value: string): { min: number; max: number } => {
  const match = value.match(/clamp\(\s*([\d.]+)px\s*,[^,]+,\s*([\d.]+)px\s*\)/);
  expect(match, `clamp 형태가 아니다: ${value}`).not.toBeNull();
  return { min: Number(match?.[1]), max: Number(match?.[2]) };
};

describe('brand 면 / data 면의 패딩 대역', () => {
  /**
   * 🔴 공용 `Card` 는 자기 패딩을 자기 파일에서 단일 원천으로 갖는다(그 소유권을 빼앗지 않았다).
   * 대신 두 값이 갈리는 순간을 여기서 잡는다 — 갈리면 같은 격자에 두 종류 카드가 섞였을 때
   * 줄 높이가 어긋난다.
   */
  it('DATA_SURFACE.pad 는 공용 Card 의 패딩과 같은 값이다', () => {
    const cardSource = read('components/common/Card/Card.styled.ts');

    expect(
      cardSource,
      `공용 Card 의 CARD_PADDING 이 바뀌었다면 DATA_SURFACE.pad(${DATA_SURFACE.pad})도 함께 고쳐라`
    ).toContain(`const CARD_PADDING = '${DATA_SURFACE.pad}'`);
  });

  it('고르는 면은 읽는 면보다 좁게 조인다 (캡이 세로를 먹기 때문)', () => {
    const pick = clampBounds(PICK.pad);
    const data = clampBounds(DATA_SURFACE.pad);

    expect(pick.min).toBeLessThan(data.min);
    expect(pick.max).toBeLessThan(data.max);
    // 그렇다고 다른 조로 보일 만큼 벌리지는 않는다.
    expect(data.min - pick.min).toBeLessThanOrEqual(4);
  });

  /**
   * 🔴 2026-12-13 개편(docs/redesign/BRIEF.md §2): 반경을 "안쪽 컨트롤 + 패딩"으로 역산하던 규칙
   * (24~34px)을 버리고 **카드 공통 반경 — 모바일 16px · 데스크톱 20px** 한 벌을 쓴다.
   * 두 면이 같은 반경을 쓰는지, 그 대역이 16~20 인지를 잠근다(값이 두 곳에서 갈리지 않게).
   */
  it('두 면의 반경은 카드 공통 반경(16~20px) 한 벌이다', () => {
    expect(PICK_RADIUS).toBe(CARD_RADIUS);
    expect(DATA_RADIUS).toBe(CARD_RADIUS);
    expect(clampBounds(CARD_RADIUS)).toEqual({ min: 16, max: 20 });
    // 안쪽 컨트롤은 brand 면이 여전히 한 단 크다(16 > 12) — 캡 없는 pick 카드의 신호.
    expect(Number(PICK.radiusAnchor.replace('px', ''))).toBeGreaterThan(
      Number(DATA_SURFACE.radiusAnchor.replace('px', ''))
    );
  });

  it('카드 간격이 부상 그림자 blur(12px)보다 좁지 않다', () => {
    expect(clampBounds(PICK.gap).min).toBeGreaterThanOrEqual(12);
  });
});

describe('컬러 캡 — tintscan 의 면 하한(8px)을 넘지 않는다', () => {
  /**
   * 🔴 이 한 줄이 예산의 생사다. 6 → 8 로 올리는 순간 레일은 "선"에서 "면"이 되어
   * 그 라우트의 틴트 면 예산(화면당 2)을 먹는다. 올리지 마라.
   */
  it('레일 캡은 6px 이다 (8px 이 되면 면으로 세어진다)', () => {
    expect(Number(PICK.railHeight.replace('px', ''))).toBeLessThan(8);
  });

  it('틴트 캡 3단은 모두 면으로 세어지는 높이다 (그래서 클러스터 옵트인이 필수다)', () => {
    for (const height of Object.values(PICK.capHeight)) {
      expect(Number(height.replace('px', ''))).toBeGreaterThanOrEqual(8);
    }
  });

  it('글리프 배지는 폭 하한(180px) 아래라 그 자체로는 면이 아니다', () => {
    expect(Number(PICK.glyphSize.replace('px', ''))).toBeLessThan(180);
  });

  /**
   * 사진 글리프용 큰 배지도 **같은 하한 아래**여야 한다. 이 값은 "사진이 잘 보이게" 키우다가
   * 가장 쉽게 넘길 수 있는 숫자라, 카드 최소 열 폭(260px)의 절반이라는 상한도 함께 잠근다.
   */
  it('큰 글리프 배지(사진용)도 180px 아래이고 카드 최소 열 폭의 절반을 넘지 않는다', () => {
    const large = Number(PICK.glyphSizeLg.replace('px', ''));

    expect(large).toBeGreaterThan(Number(PICK.glyphSize.replace('px', '')));
    expect(large).toBeLessThan(180);
    expect(large).toBeLessThanOrEqual(260 / 2);
  });

  it('캡은 3변으로 bleed 하고 위쪽 두 모서리만 부모 반경을 따른다', () => {
    const css = colorCap('30px', '16px');

    expect(css).toContain('margin: calc(-1 * 16px) calc(-1 * 16px) 16px;');
    expect(css).toContain('border-radius: calc(30px - 1px) calc(30px - 1px) 0 0;');
  });
});

describe('pick 면의 위계 — 층마다 수단은 하나다', () => {
  /**
   * 2026-12-13 개편: 평상시 수단(테두리 vs 옅은 그림자)은 **프리셋이 고른다** — 두 토큰 중 하나만
   * 켜져 있고(`contrast.test.ts` "본문 카드는 테두리와 그림자를 동시에 켜지 않는다"), 여기서는
   * pick 면이 그 두 토큰 **밖의** 테두리·그림자를 직접 적지 않는지를 본다.
   */
  it('평상시 수단은 프리셋의 카드 토큰에서만 받는다 (테두리·그림자를 직접 적지 않는다)', () => {
    const css = cardElevation('pick');

    expect(css).toContain('border: 1px solid var(--sb-card-border)');
    expect(css).toContain('box-shadow: var(--sb-card-shadow)');
  });

  /** e1(1px/0.05)은 흰 배경에서 보이지 않는다 — 테두리 없는 e1 카드는 base 보다 약해진다. */
  it('부상은 e1 이 아니라 e2 로 한다', () => {
    expect(cardElevation('pick')).not.toContain('--sb-shadow-1');
    expect(pickLift).toContain('--sb-shadow-2');
  });
});

/* -------------------------------------------------------------------------- */
/* 상단 리본이 둥근 모서리 밖으로 나가지 않는가 (소스 레벨)                        */
/* -------------------------------------------------------------------------- */

/**
 * 🔴 **둥근 카드의 상단 리본은 부모가 잘라야 한다.**
 *
 * 리본은 직사각형이고 카드는 라운드라, 모서리에서 카드 면은 안으로 휘는데 리본은 직진한다.
 * 사용자가 실제로 신고한 결함이다(2026-08-03: "상단 카드에 범위가 벗어나는 버그").
 *
 * 왜 렌더 테스트로 못 잡나 — `test/shared/radiusShape.test.ts` 머리말과 같은 이유다. jsdom 은
 * 레이아웃을 계산하지 않고, 실브라우저에서도 "의사요소가 부모 라운드를 넘었는가"를 읽을 API 가 없다.
 * 사람 눈으로만 보이고 코드 리뷰로는 정상으로 읽힌다. 그래서 **소스로 잠근다.**
 *
 * 규칙: 한 styled 템플릿이 상단 리본(`inset: 0 0 auto 0`)을 그리고 **그 템플릿 자신이 반경을
 * 선언**하면, 같은 템플릿에 `overflow: hidden`(또는 `clip`)이 있어야 한다.
 *
 * ⚠ 리본에 같은 반경을 주는 처방은 **대안이 아니다.** 4~6px 높이에서는 CSS 가 반경을 비례 축소해
 *   (Backgrounds L3 §5.5) 카드 곡률과 어긋난 틈을 만든다 — radiusShape 가드가 그것을 따로 막는다.
 * ⚠ 놓칠 수는 있어도(반경이 믹스인·상속으로 오는 경우) **없는 위반을 만들지는 않는다.**
 *   가드로서 옳은 방향의 오차다.
 */
const STYLED_ROOTS = ['components', 'pages', 'shared'];

const collectStyled = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry === 'node_modules' || entry.startsWith('.')) continue;
      collectStyled(full, out);
    } else if (/\.styled\.ts$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
};

/** `= styled…` 로 시작해 줄머리 백틱+세미콜론으로 끝나는 템플릿 하나. (이 레포의 표기 관례) */
const STYLED_TEMPLATE = /=\s*styled[^`]*`([\s\S]*?)\n`;/g;

/**
 * 상단 리본의 서명. 손으로 적은 `inset: 0 0 auto 0` 과 **헬퍼 호출** 둘 다 잡아야 한다 —
 * 헬퍼(`topRail()`)를 쓰면 그 문자열이 소스에 남지 않아 감사가 통째로 눈이 먼다
 * (2026-08-03 뮤테이션 검증에서 실제로 그랬다: PageHero 의 overflow 를 지워도 통과했다).
 */
const TOP_RAIL = 'inset: 0 0 auto 0';
const RAIL_SIGNATURES = [TOP_RAIL, 'topRail('] as const;

/** 소스 한 덩이를 감사한다 — 실제 파일과 아래 합성 견본이 **같은 판정 경로**를 타게 하려고 분리했다. */
const scanSource = (source: string): { rails: number; violating: number } => {
  let rails = 0;
  let violating = 0;

  for (const match of source.matchAll(STYLED_TEMPLATE)) {
    const body = match[1];
    if (!RAIL_SIGNATURES.some((signature) => body.includes(signature))) continue;
    rails += 1;

    /* 부모 자신의 선언 = 중첩 의사요소 규칙 앞부분. 리본이 자기 반경을 갖는 경우와 구분한다. */
    const pseudoAt = body.indexOf('::before');
    const own = pseudoAt === -1 ? body : body.slice(0, pseudoAt);
    if (!/(^|[\s;])border-radius:/.test(own)) continue;
    if (/(^|[\s;])overflow:\s*(hidden|clip)/.test(own)) continue;

    violating += 1;
  }

  return { rails, violating };
};

const railScan = (): { rails: number; violations: string[] } => {
  const violations: string[] = [];
  let rails = 0;

  for (const file of STYLED_ROOTS.flatMap((root) => collectStyled(resolve(REPO_ROOT, root)))) {
    const path = relative(REPO_ROOT, file).split(sep).join('/');
    const result = scanSource(readFileSync(file, 'utf-8'));
    rails += result.rails;
    for (let i = 0; i < result.violating; i += 1) violations.push(path);
  }

  return { rails, violations };
};

const RAILS = railScan();

/**
 * 합성 견본 — 손으로 적은 리본·헬퍼 리본 각각의 위반/정상 한 쌍. 레포 표기 관례(줄머리 백틱+세미콜론)를 그대로 따른다.
 * 백틱은 템플릿 안에 직접 못 넣으므로 조립한다.
 */
const TICK = String.fromCharCode(96);
const fixture = (body: string): string => ['export const Box = styled.div' + TICK, body, TICK + ';', ''].join('\n');
const RAIL_FIXTURES = [
  { source: fixture('  border-radius: 20px;\n  &::before {\n    inset: 0 0 auto 0;\n  }'), violating: 1 },
  { source: fixture('  border-radius: 20px;\n  overflow: hidden;\n  &::before {\n    inset: 0 0 auto 0;\n  }'), violating: 0 },
  { source: fixture('  border-radius: 20px;\n  &::before {\n    ${topRail(4px)}\n  }'), violating: 1 },
  { source: fixture('  border-radius: 20px;\n  overflow: clip;\n  &::before {\n    ${topRail(4px)}\n  }'), violating: 0 }
];

describe('상단 리본 — 둥근 모서리 밖으로 나가지 않는다', () => {
  /**
   * 🔴 2026-12-13 개편(docs/redesign/BRIEF.md §3·FOUNDATION.md §1 "히어로 상자 없음", "PickCard 띠 제거")이
   * 상단 리본을 **의도적으로 걷어 내는 방향**이라, 예전 하한 "레포에 리본 5개 이상"은 개편이 진척될수록
   * 거짓 실패가 된다(개편 직후 4개). 이 단정의 목적은 리본 개수를 지키는 게 아니라
   * **정규식이 죽어 아래 계약이 조용히 통과하는 것**을 막는 것이다. 그래서 둘로 나눈다.
   *  1. 감사기가 살아 있는가 — 실제 레포와 무관한 합성 견본으로 판정한다(리본이 0개가 돼도 유효).
   *  2. 실제 레포에서도 무엇인가는 잡히는가 — 하한 1. 리본이 정말 0개가 되면 이 줄과 위 가드 전체를
   *     함께 은퇴시킬지 판단하라(그때까지는 1이 "정규식이 레포 표기와 어긋났다"를 잡는다).
   */
  it('감사 대상이 실제로 잡힌다 (정규식이 죽으면 아래 계약이 조용히 통과한다)', () => {
    for (const { source, violating } of RAIL_FIXTURES) {
      expect(scanSource(source)).toEqual({ rails: 1, violating });
    }
    expect(RAILS.rails).toBeGreaterThanOrEqual(1);
  });

  it('반경을 가진 카드가 상단 리본을 그리면 overflow 로 자른다', () => {
    expect(RAILS.violations).toEqual([]);
  });

  it('topRail 은 반경을 주지 않는다 — 자르는 것은 부모다', () => {
    const css = topRail('4px');

    expect(css).toContain(TOP_RAIL);
    expect(css).toContain('height: 4px');
    expect(css).toContain('border-radius: 0');
  });
});

describe('brandPanel — 금색이 사는 유일한 자리', () => {
  it('패널 면과 그 위 글자색을 함께 낸다', () => {
    const css = brandPanel();

    expect(css).toContain('--sb-panel');
    expect(css).toContain('--sb-on-panel)');
  });

  /** 라이트에서 panel/bg 는 8프리셋 최저 12.4:1 — 경계가 필요 없다. */
  it('다크에서만 금색 헤어라인을 그린다', () => {
    const css = brandPanel();

    expect(css).toContain("prefers-color-scheme: dark");
    expect(css).toContain('--sb-on-panel-gold');
    expect(css).toContain("data-theme='light'");
  });

  /**
   * 🔴 금색은 이 믹스인이 깐 면 위에서만 합법이다(밝은 면 위 1.83:1). 범용 gold 토큰은
   * 일부러 없으므로, 새는 경로는 `color.onPanelGold` 직접 참조뿐이다.
   */
  it('공용 부품 중 금색을 직접 참조하는 곳은 없다', () => {
    const pickCard = read('components/common/PickCard/PickCard.styled.ts');

    expect(pickCard).not.toContain('onPanelGold');
  });
});
