# Hungry Hippo 디자인 시스템

새 화면을 만들 때 이 문서만 보고 일관되게 만들 수 있어야 한다.
**규칙 하나만 기억하면 된다: 값을 직접 쓰지 말고 토큰을 쓴다.**

```ts
// ❌ 하드코딩
color: #2f6f93;
padding: 14px;

// ✅ 토큰
import { color, space } from '@/shared/styles';
color: ${color.brand};
padding: ${space[4]};
```

---

## 1. 브랜드 — "빙하 위의 오로라"

> 팔레트 프리셋 도입 후 이 절의 색 이야기는 **aurora 프리셋**의 정체성이다(§2 프리셋 참고 —
> 기본 프리셋은 **hippo**, 2026-12-13 개편). 단, "시그니처는 여섯 곳뿐" 같은 **역할 규칙은 전 프리셋 공통**이다.

**글레이셔 애저(glacier azure, hue ~200)** + 오로라 리본(glacier→teal→violet).

차가운 빙하의 인상과 금융의 신뢰감이 만나는 지점으로 hue ~200을 골랐다.
순수 네이비는 은행 UI에서 너무 흔하고, 더 청록으로 가면 헬스케어처럼 읽힌다.

**내러티브**: 극지의 밤. 페이지 배경은 빙하(ice-white/polar-night)로
차분하게 두고, 배당이 쌓여 목표에 다가가는 지점에서만 오로라 리본이 빛난다.

### 오로라 시그니처 — 적용처는 이 여섯 곳뿐

| # | 적용처 | 토큰 |
|---|---|---|
| 1 | hero 지표의 좌측 액센트 바 | `gradient-aurora` |
| 2 | 목표 달성 진행률 바 채움 | `gradient-aurora` (트랙은 `progress-track`) |
| 3 | 활성 탭 하단 인디케이터 | `gradient-aurora` |
| 4 | primary CTA 버튼 채움 | `gradient-cta` |
| 5 | 카드 hover 액센트 바 (프리셋·ScenarioCard·TourPopover) | `gradient-aurora` |
| 6 | BrandMark(로고) | `--sb-ribbon-stop-1~3` |

여기에 **다크에서만** 페이지 상단 배경 글로우(`bg-glow`, body 한 곳)가 앰비언트로 깔린다
(라이트는 순백 캔버스라 글로우가 없다 — 2026-08-03).
**이 목록 밖에 리본/글로우를 추가하지 마라** — 시그니처는 희소해야 시그니처다.
작은 유틸리티 버튼·상태 토글은 솔리드 `color.brand`를 유지한다.

### 리본이 2종인 이유 (표시용 vs CTA용)

- **표시용 `gradient-aurora`** — 그 자체가 보이는 요소(액센트 바·진행률·탭 인디케이터).
  기준은 놓이는 서피스 대비 **3:1** (WCAG 1.4.11).
- **CTA용 `gradient-cta`** — 위에 라벨이 얹히는 요소(primary 버튼).
  기준은 모든 stop이 **`on-brand` 라벨** 대비 **4.5:1** (WCAG 1.4.3).
  라벨 색은 프리셋마다 다르다(velog/sunset/ink 다크는 어두운 라벨) — **#fff 하드코딩 금지, 반드시 `color.onBrand`**.

teal의 물리 특성상 두 조건을 한 색으로 만족 못 한다(다크 리본 teal #2dd4bf는 흰 라벨 1.9:1).
그래서 stop이 다르다 — 하나로 합치려는 시도가 곧 회귀다. `contrast.test.ts`가 stop별로 강제한다.

### accent는 크롬 전용 — 숫자 데이터에 금지

`accent`(오로라 teal, 성장·복리·달성)와 `accentAlt`(green, 목표·추천·프로모)는
아이콘·배지·장식 같은 **크롬에만** 쓴다. **숫자(금액·퍼센트)에 칠하면 안 된다** —
부호 있는 숫자의 색은 오직 `dataPositive`/`dataNegative`(up/down 램프)다.
teal·green이 상승처럼 오독되는 순간 데이터 색 체계가 무너진다.

두 액센트는 같은 **틸/그린 축**의 양 끝이라(브랜드와 한 시스템) 서로 뭉치지 않게
`contrast.test.ts`가 **ΔE ≥ 15**를 강제한다. `accentAlt`가 violet이던 시절의 서술을 보면
2026-07-28 아이덴티티 패스 이전 문서다 — violet 램프(`auroraViolet`)는 이제
**리본/CTA stop-3 전용**으로만 남아 있다.

로고 마크(`components/BrandMark`)는 같은 중심에서 커지는 원 세 개 = 복리(누적)의 시각화다.

---

## 2. 토큰 구조 (2계층 + 프리셋)

```
primitives.ts   원시 램프/스케일 — 의미 없음. 화면에서 직접 쓰지 마라.
      ↓
presets/        팔레트 프리셋 레지스트리(THEME_PRESETS) — 역할 → hex 의 유일한 진실 공급원.
      ↓         8프리셋(velog/forest/aurora/vivid/navy-gold/grape/sunset/ink, 프리셋당 파일 1개) × light/dark.
      ↓         globalStyles가 이걸로
semantic.ts     CSS 변수를 찍고, 대비 검증 테스트(contrast.test.ts)도 같은 값을 읽는다.
      ↓         semantic.ts는 `color` 파사드(var 참조)와 하위 호환 별칭(LIGHT/DARK_THEME=aurora)만 남는다.
tokens.ts       파사드. `@/shared/styles`가 여기서 전부 re-export 한다.
```

색은 전부 `var(--sb-*)` 문자열이다. Emotion `ThemeProvider`를 쓰지 않는다
(공용 컴포넌트 테스트가 Provider 없이 단독 렌더되기 때문). CSS 변수라서 다크·프리셋 전환에 리렌더가 없다.

### 팔레트 프리셋 — "이름은 역할, 값은 프리셋"

CSS 변수 이름과 `color.*` 파사드는 **역할**이고, 프리셋은 **값만** 바꾼다.
velog에서 `gradient-aurora`는 "오로라"가 아니라 틸그린 duotone이고 `bg-glow`는 단색이다 —
이름을 역할("시그니처 그라데이션", "페이지 배경")로 읽으면 모순이 없다.
**컴포넌트는 프리셋을 몰라야 한다** — 컴포넌트에 프리셋 분기가 생기면 설계 실패다.

| id | 표시명 | 성격 |
|---|---|---|
| `hippo`(**기본**, 2026-12-13) | 히포 바이올렛 | **틴트 캔버스**(`bg #f5f4fa` ≠ `surface #fff`) 위 무테 카드. brand 바이올렛 · accent 민트 · accentAlt 그린 |
| `velog` | 미니멀 그린 | open-color, 플랫·콘텐츠 우선. **라이트 bg 의도적 무틴트**. 다크 on-brand가 **어두운 라벨**(#121212) |
| `forest` | 포레스트 | 딥 그린/세이지 + 우디 브라운. 그린 brand ↔ success는 사용처 분리(배너 vs 컨트롤) |
| `aurora` | 오로라 | 기존 "빙하 위의 오로라" (glacier azure + teal/violet 리본), 라이트 bg 아이스블루 틴트 |
| `vivid` | 비비드 | 라벤더 화이트 + 일렉트릭 블루 + 민트/퍼플, 컬러 섀도 |
| `navy-gold` | 네이비 골드 | 크림 골드 + 딥 네이비. 골드는 장신구 전용 — **CTA 채움 금지** |
| `grape` | 그레이프 | 퍼플 + 오키드 + 인디고의 모노크로매틱. 다크 brand 3.19 knife-edge — 더 어둡게 금지 |
| `sunset` | 선셋 | 웜 코랄/앰버. 다크 on-brand **어두운 라벨**(#1e1410). CTA에 로즈 금지(danger 혼동) |
| `ink` | 잉크 | 고대비 모노크롬 — 크롬 완전 무채, **차트만 유채**(aurora 8색). 다크 on-brand #111111 |

배선: `html[data-palette='<id>']` 어트리뷰트가 프리셋을 정한다(없으면 velog — no-JS 폴백).
선택값은 jotai `palettePresetAtom`(localStorage `snowball:palette`)이 들고,
`useApplyPalettePreset`이 어트리뷰트로 반영한다. 첫 페인트 전에는 index.html의 인라인
스크립트가 박는다(FOUC 방지). id 계약은 `@/shared/constants/palette`.

**프리셋 추가 절차 (4줄)**
1. `shared/constants/palette`의 `PALETTE_PRESET_IDS`에 id 추가 + index.html 인라인 스크립트의 유효값 목록·프리페인트 배경 갱신.
2. `presets/`에 새 프리셋 파일(`<preset>.ts`)을 추가해 light/dark 전체 토큰 맵(키 집합은 기존과 동일해야 함 —
   테스트가 강제)을 정의하고, `presets/index.ts`의 `THEME_PRESETS`에 label·swatch와 함께 등록.
3. ⚠ **화면에 보이게 하려면 `VISIBLE_PALETTE_PRESET_IDS`에도 넣어야 한다** — 2026-08-01 부터 이 배열이
   노출을 가르는 단일 게이트이고, 지금은 기본 팔레트 하나만 담고 있다(같은 파일의 주석에 되돌리기 체크리스트).
   1·2번만 하면 토큰·대비 게이트는 살아나지만 어떤 화면에도 나타나지 않는다.
4. `npx vitest run shared/styles` — 새 프리셋까지 자동 순회되는 대비·ΔE·키 동등성 전부 그린이어야 출시 가능.

### 색 램프 (primitive)

| 램프 | 용도 |
|---|---|
| `brand` 50–900 | 브랜드 애저 (오로라 리스타일에서 채도 증폭 — 구 500 대비 ΔE 7.8) |
| `auroraTeal` 50–900 | 오로라 teal — 성장·복리 **크롬** (데이터 상승색 아님) |
| `auroraViolet` 50–900 | 오로라 violet — **리본/CTA stop-3 전용** (구 accent-alt 역할은 auroraGreen으로 이관) |
| `auroraGreen` 50–900 | 오로라 green — 목표·추천·프로모 **크롬** (600/400 = 워드마크 뒷 낱말 끝 stop) |
| `neutral` 0–950 | ice-white / polar-night — 파랑 틴트 쿨 슬레이트 |
| `up` / `down` | 데이터 상승/하락 (**불변** — 오로라와 분리) |
| `positive` / `warning` / `danger` | 상태 (**불변**) |

### 시맨틱 토큰

> 아래 표의 hex는 **aurora 프리셋** 값이다(역할 설명용 예시). 다른 프리셋의 값은 `presets/`(`presets/aurora.ts` 등)가
> 진실 공급원이고, 역할(토큰 이름)과 용도 열은 전 프리셋 공통이다.

| 토큰 | 라이트 | 다크 | 용도 |
|---|---|---|---|
| `color.bg` | `#ffffff` | `#0a1220` | 페이지 배경 — 🔴 **라이트는 전 프리셋 순백**(2026-08-03) |
| `color.surface` | `#ffffff` | `#131f33` | 카드 |
| `color.surfaceRaised` | `#ffffff` | `#1b2a44` | 떠 있는 것(모달) |
| `color.surfaceSunken` | `#e6eef7` | `#0e1727` | 한 단계 내려간 영역 |
| `color.border` | `#cdd8e2` | `#26354e` | 🔴 카드 윤곽 — **흰 캔버스에서 격을 말하는 주역**(라이트 1.44~1.49:1) |
| `color.borderStrong` | `#75859a` | `#5f7291` | **컨트롤 경계** (input/select) — 3:1 |
| `color.text` | `#131f33` | `#e8eef8` | 본문 |
| `color.textSecondary` | `#43556b` | `#a9b7cc` | 라벨 |
| `color.textMuted` | `#536679` | `#8fa0b8` | 캡션/힌트 |
| `color.brand` | `#0a6da3` | `#0c7cb3` | primary 채움(솔리드) |
| `color.brandText` | `#085a88` | `#79c5e6` | 브랜드 톤 텍스트 |
| `color.accent` | `#0d9488` | `#2dd4bf` | 오로라 teal 표시(비텍스트 크롬) |
| `color.accentText` | `#0b6b5d` | `#2dd4bf` | teal 텍스트 (4.5:1 검증) |
| `color.accentSubtle` / `accentBorder` | teal 틴트 | teal 틴트 | 배지/칩 서피스·경계 |
| `color.accentAlt` | `#22a06b` | `#6ee7a0` | 오로라 green 표시 |
| `color.accentAltText` | `#0f763a` | `#6ee7a0` | green 텍스트 (4.5:1 검증) |
| `color.accentAltSubtle` / `accentAltBorder` | green 틴트 | green 틴트 | 배지/칩 서피스·경계 |
| `color.identity` | `#0a6da3` | `#3ba5d3` | 아이덴티티 채움 (리본·아이콘 배지, **전 프리셋 공통** / 텍스트 금지) |
| `color.identitySubtle` / `identityBorder` | `#eaf6fd` / `#aadcf2` | `#0d3d5a` / `#085a88` | 아이덴티티 틴트 면·경계 (히어로·빈 상태, **전 프리셋 공통**) |
| `color.identityText` | `#085a88` | `#79c5e6` | 아이덴티티 면 위 라벨 (4.5:1 검증, **전 프리셋 공통**) |
| `color.gradientAurora` | glacier→teal→violet | (밝은 stop) | 표시용 리본 |
| `color.gradientCta` | 흰 라벨 4.5:1 stop | (동) | primary CTA 채움 |
| `color.gradientHero` / `gradientHeroSoft` | `#ffffff` / `#f9fbfd` | `#131f33` / `#17253c` | **면 배경 전용** 히어로 — 🔴 **더 이상 그라데이션이 아니다**(= surface / surface-muted) |
| `color.gradientWordmarkSnow` / `...Income` (이름은 구 제품명 잔재인 식별자, 값은 워드마크 앞/뒷 낱말) | `#3ba5d3→#79c5e6` / `#0d9488→#22a06b` | `#79c5e6→#aadcf2` / `#2dd4bf→#6ee7a0` | 워드마크 텍스트 그라데이션 (**전 프리셋 공통**) |
| `color.wordmarkSnowSolid` / `wordmarkIncomeSolid` | `#3ba5d3` / `#0d9488` | (라이트와 동일) | 워드마크 단색 폴백 |
| `color.bgGlow` | `#ffffff` | radial×2+bg | body 배경 전용 — 🔴 **라이트 글로우는 걷었다**(다크는 유지) |
| `color.surfaceGlass` / `surfaceGlassFallback` | `rgba(255,255,255,0.78)` / `#ffffff` | `rgba(27,42,68,0.85)` / `#1b2a44` | 서리유리 (다크 알파 0.85 미만 금지) |
| `color.progressTrack` | `#e6eef7` | `#0e1727` | 진행률 트랙 |
| `color.dataPositive` | `#d92d20` | `#f4776a` | **상승** (불변) |
| `color.dataNegative` | `#1668c9` | `#71aaf0` | **하락** (불변) |

> 그라데이션 stop의 진실 공급원은 스칼라 토큰(`--sb-ribbon-stop-1~3`, `--sb-cta-stop-1~3`)이고,
> 그라데이션 문자열은 semantic.ts 안에서 그 스칼라로 조립된다. stop을 바꾸면 문자열도 따라온다.
>
> **히어로·워드마크 그라데이션에는 스칼라 stop을 병기하지 않는다**(CSS 변수가 6→14개로 늘고,
> 무엇보다 "배포되는 문자열"이 아니라 그 사본을 검사하게 된다). 대신 `contrast.test.ts`가
> 그라데이션 문자열에서 hex stop을 파싱해(`parseGradientStops`) **경로 최악 지점**을 잰다.

> **다크에서 위계 만드는 법**: 그림자가 안 보이므로 **서피스가 밝아질수록 위로 뜬다**.
> `sunken < base < raised`. 라이트에서는 그림자(`elevation`)가 그 역할을 한다.
>
> 이 3단을 카드에 배정하는 레시피가 `surfaces.ts` 의 **`cardElevation(tier)`** 다(배경·테두리·그림자를
> 한 번에 낸다). 🔴 **한 면이 테두리와 그림자를 동시에 갖지 않는다** — 주역은 그림자, 본문은 테두리,
> 부속은 면색. 카드 표면은 이 세 속성을 스스로 적지 말고 여기서 받는다
> (가드: `test/shared/cardElevationHierarchy.test.ts`).

### 🔴 흰 캔버스 — 격을 말하는 채널 (2026-08-03)

> ⚠ **2026-12-13 개편: 기본 프리셋 `hippo` 는 이 절의 예외다.** 캔버스가 옅은 틴트(`#f5f4fa`)이고 카드가
> 흰색이라 **면색이 다시 격을 말한다** — 본문 카드는 테두리 없이 면 차이 + 옅은 그림자다. 수단은
> 프리셋 토큰 `card-border`/`card-shadow` 가 고르고(`cardElevation('base')` 가 읽는다), 아래 순백·경계선
> 대역 계약은 **나머지 8프리셋에만** 적용된다(`contrast.test.ts` 의 `TINTED_CANVAS_PRESETS`).
> 캔버스 위에 직접 놓는 틴트는 알파 혼합(`color-mix(… , transparent)`)으로 만든다 — 불투명 subtle 은 안 보인다.

사용자 결정으로 **라이트 `bg` 가 전 프리셋 순백**이 됐다("페이지 전체 배경색이 흰색").
그 한 줄이 시스템 전체를 바꾼다 — `bg = surface = surface-raised = #ffffff` 라서
**면색이 더 이상 카드의 격을 말하지 못한다.**

| | 종전 | 지금 |
|---|---|---|
| 카드를 세우는 것 | 흰 카드 vs 회색 배경(면색) | **1px 헤어라인 + 여백** |
| 주역(raised) | `surface-raised` 면색 + 약한 e2 | `border: none` + **보이는 e2** |
| 부속(sunken) | `surface-sunken` 면색 | 그대로 — 흰 캔버스에서 오히려 또렷해졌다 |

실측(라이트, 8프리셋):

```
  bg = surface = surface-raised   #ffffff       (navy-gold 만 surface 아이보리 #fffcf5)
  surface-muted   1.03~1.07:1     카드 '안'의 타일 — 속삭임. 🔴 더 어둡게 못 내린다
                                  (공통 data-positive 가 ink 에서 4.50:1 knife-edge)
  surface-sunken  1.11~1.25:1     들어간 자리(표 머리·코드·빈 상태) — 유일한 진짜 계단
  border          1.44~1.49:1     🔴 새 주역. 구 값은 1.19~1.39(장식)
                                  참고: 다크 border 는 원래 1.34~1.49 였다 — 라이트만 뒤처져 있었다
```

지키는 것: `contrast.test.ts` 의 **"라이트 캔버스는 순백이다"** · **"라이트 경계선은 흰 캔버스
위에서 격을 말한다(1.35~1.60:1)"** · **"라이트 페이지 글로우는 캔버스와 같은 단색이다"**.

#### 파스텔 히어로 램프를 걷었다

`gradient-hero` / `gradient-hero-soft` 는 **더 이상 그라데이션이 아니다**(= 그 테마의 `surface` /
`surface-muted`). 구 값(아이스블루 205° → 민트 158°)은 프리셋 hue 와 무관한 **옛 브랜드 잔재**였다 —
선셋 프리셋의 히어로가 하늘색이었고 grape 도 마찬가지였다. 그 램프는 16테마 32그라디언트 중
**전역 대비 최악 지점**(velog 다크 4.58:1)도 함께 갖고 있었다. 유도·근거 전문은
`presets/gradients.ts` 머리말.

유지한 그라디언트 3계열과 근거: `gradient-aurora`·`gradient-cta` 는 stop 이 **그 프리셋 자신의**
brand/accent 램프에서 나오고 3~6px 선·작은 버튼에만 앉는다. `gradient-wordmark-*` 는 제품 이름
그 자체이고 WCAG 1.4.3 이 로고 텍스트를 면제한다.

🔴 **틴트 면 예산이 하나 풀렸다**(히어로가 더 이상 채도 면이 아니다 — 구 내역은 대개 ①히어로
②푸터로 2/2 였다). 상한은 그대로 **2** 다. 자동으로 채우지 마라 — 흰 캔버스의 이득은 절제에서
나온다. 쓸 거라면 화면당 딱 한 장, 그 화면을 켠 이유(결과 요약·마무리 CTA)에만.

### 상승/하락은 왜 빨강/파랑인가 (의도적 결정)

한국 증권 관례를 따른다: **상승 = 적색, 하락 = 청색**. 서구권과 반대다.
사용자가 한국 배당 투자자이고 국내 증권사 앱이 전부 적색 상승이라, 여기서 뒤집으면 오독을 유발한다.

**이 램프는 숫자(데이터)에만 쓴다.** 버튼·에러 같은 크롬에는 절대 쓰지 않는다.
그래서 `danger`(파괴적 액션/에러)와 적색이 겹쳐도 맥락이 충돌하지 않는다.

### 타이포

**서체는 역할 4종**이고 전부 셀프호스팅한다(CDN 금지 — 프라이버시·렌더블로킹·오프라인 실패).
동적 서브셋이라 브라우저는 **실제로 그리는 글자의 조각만** 내려받는다.

| 토큰 | 서체 | 어디에 |
|---|---|---|
| `font.sans` | Wanted Sans | 본문·라벨·힌트·버튼·입력 (기본값) |
| `font.display` | Gmarket Sans | **워드마크 전용**(2026-12-13). 헤딩 `h1~h6` 은 `globalStyles` 가 `font.sans` 700 으로 그린다 |
| `font.heroNumeric` | LINE Seed Sans KR | **화면당 1곳**의 주인공 숫자 (hero StatTile 값, GoalMeter 퍼센트) |
| `font.dataNumeric` | Inter + `tabular-nums` | 그 외 모든 숫자 (StatTile default, DataTable 값 셀, 차트 축·툴팁) |

> 컴포넌트에서 `font-family` 문자열을 **직접 쓰지 마라**. 색과 같은 규율이다 — 반드시 토큰을 거친다.
> 헤딩은 본문 서체라 굵기(700~800)와 크기 둘 다로 위계를 만든다. 지면에서 `font-family: ${font.display}` 를
> 제목에 직접 걸지 마라(워드마크만 쓴다).

적재 지점: `main.tsx`(Wanted Sans = npm 동적 서브셋) + `shared/styles/selfHostedFonts.css`
(나머지 3종 = `public/fonts/` 서브셋 — 생성물, `tools/fonts/build.mjs`가 만든다. 출처·라이선스는
[`public/fonts/README.md`](../../public/fonts/README.md)).

| 단계 | px | 쓰는 곳 |
|---|---|---|
| `2xs` | 12 | 배지·조밀한 표 칸에만 (13px 미만은 쓰지 않는다) |
| `xs` | 13 | 캡션, 지표 라벨 |
| `sm` | 14 | **보조 본문**, 라벨, 작은 버튼·탭 |
| `base`(=`md`) | 16 | **본문 기본**, 버튼, 입력값 |
| `lg` | 17 | 카드 제목 |
| `xl` | 18 | 강조 본문 |
| `2xl` | 20 | 섹션 제목, 지표 값(default) |
| `3xl`–`4xl` | 24–28 | 페이지 제목(모바일 24 · 데스크톱 28) |
| `5xl`–`6xl` | 36–44 | 대표 숫자(hero 지표) |

(2026-12-13 개편 — 종전 본문 14px 스케일에서 한 단계씩 올렸다.)

weight: `regular 400` / `medium 500` / `semibold 600` / `bold 700` / `extrabold 800`(hero 값 전용)

> **숫자에는 반드시 `${font.numeric}`** (tabular-nums). 표에서 자릿수가 안 맞으면 눈이 흐른다.

### 간격 · 라운드

4px 베이스라인. `space[1]`=4 … `space[4]`=16 … `space[12]`=48
라운드: `xs`6 / `sm`10 / `md`12(컨트롤) / `lg`16 / `xl`20 / `pill`999 (칩·탭·스위치는 항상 `pill`)
카드 바깥 반경은 `CARD_RADIUS`(모바일 16 · 데스크톱 20) 한 벌, 컨트롤 높이는 `CONTROL_HEIGHT`(lg 48 / md 40 / sm 32),
터치 타깃은 `TOUCH_TARGET` 48px, 입력칸 면은 `fieldSurface`(채움형)다.

---

## 3. 프리미티브 (`@/components`)

| 컴포넌트 | variant / props | 언제 |
|---|---|---|
| `Button` | `primary` `secondary` `ghost` `danger` × `sm` `md`, `loading` `fullWidth` `iconOnly` | 앱의 **모든** 버튼 |
| `Toggle` | `size`(현재 `'md'` 단일) — 디자인 고정 | 스위치 컨트롤만 |
| `ToggleField` | 라벨 줄 + `Toggle` + 도움말 | 설정 한 줄 |
| `Chip` | `selected` `onClick` `onRemove` | 티커/프리셋 조각 |
| `StatTile` | `emphasis: hero \| default`, `tone: neutral \| positive \| negative` | 지표 |
| `Card` | `title` `subtitle` `titleRight` `tone: raised \| default \| sunken \| wash` | 카드 |
| `Banner` | `info` `warning` `danger`, `onDismiss`, `role` | 공지/경고/에러 |
| `Tabs` | `items` `activeId` `onChange` | 탭 |
| `Modal` | `title` `actions` `onBackdropClick` | 모달 (640px 이하에서는 바텀시트) |
| `IconTile` | `tone` `size: sm \| md \| lg` | 아이콘을 담는 틴트 타일(장식) |
| `SectionHeader` | `title` `titleAs` `description` `icon` `action` | 카드 묶음 위의 머리 |
| `StickySummaryBar` | `ariaLabel` `label` `value` `hint` `action` `visibility` | 하단 고정 요약 바(탭바 위) |
| `CalculatorSplit`/`Aside`/`Main` | — | 계산기 2단(PC 좌 입력 sticky · 우 결과) |

새 조각의 사용 예는 [docs/redesign/FOUNDATION.md](../../docs/redesign/FOUNDATION.md).

### 지켜야 할 것

- **`primary` 버튼은 화면당 하나.** 둘이면 사용자는 뭘 눌러야 할지 모른다.
- **`hero` StatTile도 화면당 하나.** 둘을 hero로 만들면 0개가 된다.
- 위계는 **크기·무게·서피스**로 만든다. **색으로 만들지 마라** — 색은 방향성(상승/하락)에 남겨둔다.
- `tone`은 **부호가 있는 값**에만. 그냥 큰 숫자에 색을 칠하면 의미가 죽는다.

---

## 4. 접근성 (자동 검증됨)

`shared/styles/contrast.test.ts`가 토큰을 바꿀 때마다 **숫자로** 강제한다:

- 본문 텍스트 **4.5:1** (WCAG 1.4.3 AA) — 모든 텍스트 × 모든 서피스 조합
- 비텍스트(컨트롤 경계, 포커스 링, 액센트, 리본 stop) **3:1** (WCAG 1.4.11)
- CTA 리본: 모든 stop × **on-brand 라벨** **4.5:1** — 그라데이션의 가장 밝은 구간까지 (라벨 색은 프리셋 소관 — 흰색 가정 금지)
- 서리유리: 최악 배경 4건을 `compositeOver`로 알파 합성해 실제 화면 대비로 검증
  (다크 글래스 알파를 0.85 밑으로 내리면 여기서 탈락한다)
- 차트 시리즈: 라이트·다크 **양쪽에서** 3:1 + 시리즈끼리 **ΔE ≥ 20**

> 그라데이션/글로우/글래스 **문자열 토큰**은 `contrastRatio()`에 넣으면 throw 된다.
> 검증 쌍에는 스칼라 stop 토큰만 넣는다.

> 대비비는 **휘도만** 본다. 보라와 올리브는 밝기가 같아 대비 1.0이 나오지만 명백히 다른 색이다.
> 그래서 시리즈 구분은 대비비가 아니라 **ΔE(지각적 거리)** 로 잰다.

그 외:
- 터치 타겟 48×48(2026-12-13, 종전 44) — 시각 크기는 유지하고 `::before`로 히트 영역만 넓힌다(밀도 유지).
- 포커스 링은 전역(`globalStyles`)에서 처리한다. 컴포넌트에서 `outline: none` 하지 마라.
- `prefers-reduced-motion` 존중 — 전역에서 transition/animation을 끈다.
- 스위치는 **보이는 방식**이지 시맨틱이 아니다. `role="switch"`로 바꾸지 마라 (네이티브 checkbox 유지).

---

## 5. 차트

시리즈 8색은 프리셋별 시맨틱 토큰(`--sb-chart-series-0..7`)이다. 색 공급원 규칙:

- **캔버스(ECharts 옵션)**: `getChartTheme().series` — 옵션 빌드 시점에 실제 hex로 해석.
  jsdom/SSR 폴백은 기본 프리셋(velog) 라이트 값이라 테스트가 결정적이다.
- **DOM(범례 점 등)**: `CHART_SERIES_VARS` (`var(--sb-chart-series-N)`) — 프리셋 전환 자동 추종.
- `CHART_SERIES` 상수는 aurora 고정 hex — **deprecated**, 프리셋을 따라가지 않는다.

⚠ 캔버스는 CSS 변수를 다시 읽지 않는다 — 프리셋 전환 시 차트 옵션 `useMemo` 의존성에
`palettePresetAtom` 값이 들어 있어야 한다(useMainComputed / ChartPanel / MonthlyCashflow 참고).
축선·눈금은 껐다 — 격자선만 남긴다(데이터 잉크 비율).

새 시리즈 색이 필요하면 각 프리셋의 `chart-series-*`에 추가하고 `contrast.test.ts`를 돌려라.
실패하면 그 색은 못 쓴다(각 프리셋의 라이트·다크 surface 양쪽 3:1 + 세트 내 ΔE ≥ 20).
