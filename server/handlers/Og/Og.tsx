import { ImageResponse } from '@vercel/og';
/*
  ⚠ 배럴(`@/pages/Main/hooks/persistence`)이 아니라 `shareLink` 를 **직접** 가져온다.
  배럴은 `usePortfolioPersistence` → `@/shared/lib/analytics` 를 끌고 오는데, analytics 는 모듈 스코프에서
  `import.meta.env.VITE_GA_MEASUREMENT_ID` 를 읽는다. Vercel Node 런타임에는 `import.meta.env` 가 없으므로
  **import 되는 순간 TypeError 로 함수 전체가 죽는다** (아래 try/catch 로도 못 잡는다 — 모듈 평가 단계다).
  실제로 번들해서 Node 로 돌려 보고 잡은 문제다. 앱 배럴을 우회하는 이 규칙은 폴더가 `server/handlers/` 로
  옮겨져도 그대로 유효하다 — 근거가 Vercel 디렉터리 규약이 아니라 **런타임 제약**이기 때문이다.
*/
import { decodeSharedScenario } from '@/pages/Main/hooks/persistence/shareLink';
import {
  summarizeShareCodeForOg,
  summarizeSharedScenarioForOg,
  summarizePostSimSummaryForOg,
  formatOgAmount,
  formatOgHoldingsLine,
  type OgCardModel
} from '@/pages/Main/utils/ogCard';
import {
  DB_SHARE_KEY_PATTERN,
  fetchPublicPostOgSource,
  fetchSharedSnapshotByKey,
  POST_ID_PATTERN
} from '@/shared/lib/og';
import { toNodeHandler } from '@/shared/lib/server';
import { disableGsub } from './Og.utils';

/**
 * 동적 OG 이미지 — `/api/og?share=<공유 코드>` → 1200×630 PNG.
 *
 * ## 런타임: Node.js (Edge 아님) — **`toNodeHandler` 어댑터 필수**
 * Node 를 고른 이유: `@vercel/og` 는 resvg.wasm(1.4MB) + yoga.wasm(72KB) 를 함께 싣는다. Edge 의 코드 크기
 * 한도는 **Hobby 1MB(gzip 후)** 라 폰트/앱 로직까지 얹으면 배포가 실패한다(Node 는 250MB). 더해 Edge 번들러는
 * `@/` alias(tsconfig paths)를 해석하지 못한다.
 *
 * 다만 "Node = `export const config` 를 안 쓰면 끝"이 **아니다**. Node 런타임은 `(req, res)` 로 호출하므로
 * 웹 표준 `handler` 를 그대로 default export 하면 `res.end()` 가 없어 **무응답 타임아웃**이 된다
 * (2026-07-20 실제 장애). 그래서 default 는 `toNodeHandler(handler)` 다 — 벗지 말 것.
 * 바이너리(PNG) 본문은 어댑터의 `arrayBuffer()` 경로로 온전히 전달된다.
 *
 * ## 절대 5xx 를 내지 않는다
 * 크롤러/스크래퍼(카카오톡·페이스북·트위터)는 미리보기 요청이 실패하면 **카드를 아예 포기**한다.
 * 그래서 모든 실패 경로는 정적 `STATIC_OG_IMAGE` 로 302 하거나 기본 카드를 그린다.
 *
 * ## 확장 지점
 * Supabase 시나리오 id(`?id=`)는 아직 지원하지 않는다. `resolveCardModel` 한 곳만 고치면 된다.
 */

const WIDTH = 1200;
const HEIGHT = 630;

/**
 * 카드를 못 그렸을 때 대신 내주는 **정적 공유 이미지**.
 *
 * 🔴 `index.html` 의 `og:image`·`twitter:image` 와 **같은 파일**이어야 한다. 그런데 그쪽은 HTML 이라
 * 이 상수를 가져다 쓸 수 없어서, 같은 값이 두 곳에 적혀 있다. 어긋나면 이 폴백이 **없는 파일로
 * 302** 하고, 수집기는 404 를 만나 미리보기 카드를 통째로 포기한다 — 오류 로그 하나 없이.
 * 그래서 `test/api/ogImageAsset.test.ts` 가 둘이 같은지, 그 파일이 실제로 있는지 잠근다.
 *
 * ⚠ 그림을 새로 만들 때는 **이름도 바꾼다**(같은 이름 덮어쓰기 금지). 카카오·페이스북이 이미지를
 *   주소로 캐시해서, 이름이 같으면 옛 그림이 계속 나간다 — index.html 주석에 전말이 있다.
 */
const STATIC_OG_IMAGE = '/og-hungry-hippo.png';

/** 브랜드 팔레트 (shared/styles/primitives.ts 의 brand 램프와 동일 값). */
const COLOR = {
  brand800: '#0a4a6e',
  brand600: '#0a6da3',
  brand500: '#0c7cb3',
  brand100: '#d3ecf9',
  surface: '#ffffff',
  textPrimary: '#334458',
  textSecondary: '#536679'
} as const;

type LoadedFont = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: 'normal';
};

/**
 * 본문 서체(Wanted Sans)를 **런타임에 fetch** 한다.
 *
 * - Satori 는 시스템 폰트를 못 쓴다. 한글을 그리려면 폰트 바이트를 직접 넘겨야 한다.
 * - Satori 가 읽는 포맷은 ttf/otf/woff 뿐이다. **woff2 는 지원하지 않는다** → 화면이 쓰는 동적 서브셋
 *   woff2 는 여기서 쓸 수 없고, 같은 npm 패키지의 `fonts/otf/*.otf`(웨이트당 약 1.3MB)를 쓴다.
 * - 함수 번들에 인라인하지 않고 **우리 배포 도메인의 정적 파일**(`/fonts/*.otf`)로 받아온다.
 *   vite 플러그인이 빌드 때 node_modules → dist/fonts 로 복사한다(레포에 바이너리를 커밋하지 않는다).
 *   외부 CDN(jsDelivr 등)에 의존하지 않으므로 서드파티 장애에 영향받지 않는다.
 * - 모듈 스코프에 캐시해서 워밍된 컨테이너에서는 다시 받지 않는다.
 *
 * ⚠ OG 카드는 **한 서체로만** 그린다(헤딩/숫자 역할 분리는 화면 전용) — Satori 에 넘길 폰트가 늘면
 *   콜드 스타트마다 그만큼 더 받는다. 카드 위계는 크기·굵기로 만든다.
 */
let fontsPromise: Promise<LoadedFont[]> | null = null;

const fetchFont = async (origin: string, file: string, weight: 400 | 700): Promise<LoadedFont> => {
  const response = await fetch(new URL(`/fonts/${file}`, origin));
  if (!response.ok) throw new Error(`font fetch failed: ${file} (${response.status})`);

  // ⚠ GSUB 를 끄지 않으면 라틴 글자가 든 모든 카드가 500 이다(근거: Og.utils.ts).
  return { name: 'Wanted Sans', data: disableGsub(await response.arrayBuffer()), weight, style: 'normal' };
};

const loadFonts = (origin: string): Promise<LoadedFont[]> => {
  if (!fontsPromise) {
    fontsPromise = Promise.all([
      fetchFont(origin, 'WantedSans-Regular.otf', 400),
      fetchFont(origin, 'WantedSans-Bold.otf', 700)
    ]).catch((error: unknown) => {
      // 실패를 캐시하면 컨테이너가 살아 있는 동안 영구히 폴백된다. 다음 요청이 다시 시도하도록 비운다.
      fontsPromise = null;
      throw error;
    });
  }

  return fontsPromise;
};

/**
 * 제품 한 줄 소개. 모든 카드의 셸 우상단 태그라인이자, 공유 코드가 없거나/깨졌을 때 그리는
 * 기본 카드의 헤드라인이다 — **한 곳에서만 고친다**(같은 문구를 두 번 적으면 리브랜딩 때 한쪽만 바뀐다).
 */
const DEFAULT_HEADLINE = '배당 재투자 시뮬레이터';
const DEFAULT_SUBLINE = '배당주·ETF 포트폴리오의 재투자 복리 효과를 계산합니다';

const StatCard = ({ label, value, hint }: { label: string; value: string; hint: string }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      backgroundColor: COLOR.surface,
      borderRadius: 24,
      padding: '32px 36px'
    }}
  >
    <div style={{ display: 'flex', fontSize: 26, color: COLOR.textSecondary, fontWeight: 400 }}>{label}</div>
    <div style={{ display: 'flex', fontSize: 76, color: COLOR.brand600, fontWeight: 700, lineHeight: 1.15, marginTop: 6 }}>
      {value}
    </div>
    <div style={{ display: 'flex', fontSize: 24, color: COLOR.textSecondary, fontWeight: 400, marginTop: 4 }}>{hint}</div>
  </div>
);

/**
 * 브랜드 마크 — 외부 이미지를 받지 않도록 도형으로만 그린다(Satori 는 원격 이미지를 받아야 해서
 * 콜드 스타트와 실패 경로가 늘어난다).
 *
 * ⚠ **에셋 교체 대기.** 이 도형은 구 브랜드 모티프를 그린 것이라 현재 브랜드(Hungry Hippo)와 맞지 않는다.
 * 마스코트/심볼 SVG 가 확정되면 그 에셋으로 교체한다 — 여기서 임의로 다시 그리지 마라(잘못 그린 마스코트는
 * 중립 도형보다 나쁘다).
 */
const BrandMark = () => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 56,
      height: 56,
      borderRadius: 999,
      backgroundColor: COLOR.surface
    }}
  >
    <div style={{ display: 'flex', width: 26, height: 26, borderRadius: 999, backgroundColor: COLOR.brand600 }} />
  </div>
);

const Shell = ({ children }: { children: React.ReactNode }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      height: '100%',
      padding: '56px 64px',
      justifyContent: 'space-between',
      backgroundColor: COLOR.brand600,
      backgroundImage: `linear-gradient(135deg, ${COLOR.brand800} 0%, ${COLOR.brand600} 55%, ${COLOR.brand500} 100%)`,
      fontFamily: 'Wanted Sans'
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <BrandMark />
        <div style={{ display: 'flex', fontSize: 34, color: COLOR.surface, fontWeight: 700, marginLeft: 18 }}>
          Hungry Hippo
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 24, color: COLOR.brand100, fontWeight: 400 }}>{DEFAULT_HEADLINE}</div>
    </div>
    {children}
  </div>
);

const ScenarioCard = ({ model }: { model: OgCardModel }) => {
  /*
   * 헤드라인 우선순위: 글 제목(post 경로) → 구성 요약.
   * post 카드는 sim_summary 만 읽어 종목별 비중이 없다 — 그대로 두면 "5개 종목" 처럼 정보가 없는
   * 문구가 헤드라인이 된다. 갤러리 글은 제목이 그 글의 정체성이라 미리보기에는 제목이 맞다.
   * ⚠ `?s=`/`?share=` 는 headline 이 undefined 라 이 분기를 건너뛴다 → 출력 바이트 불변.
   */
  const holdingsLine = model.headline || formatOgHoldingsLine(model.holdings, model.hiddenHoldingCount);
  const contributionLine = `월 ${formatOgAmount(model.monthlyContribution)} 적립 · ${model.durationYears}년 투자`;
  // `targetReachedYear` 는 **달력 연도**다(연차가 아니다). 앱의 `targetYearLabel` 과 같은 표기를 쓴다.
  // ⚠ 목표 미설정(targetMonthlyDividend<=0)이면 도달/미도달 문구를 붙이지 않는다 — findTargetYear(rows,0)이
  //   1년차를 즉시 "달성"으로 잡아 오해를 부른다(ogCard targetMonthlyDividend 주석·pitfalls). 텍스트(og:title)와
  //   동일 가드라 카드 이미지와 미리보기 문구가 어긋나지 않는다.
  // ⚠ `targetReachedInYears`(post 경로 전용, sim_summary 는 시작일이 없어 달력연도 복원 불가)가 있으면 "N년차
  //   달성"을 **최우선**으로 쓴다. `?s=`/`?share=` 는 이 값이 undefined 라 이 분기를 건너뛰어 출력 바이트 불변.
  const targetLine =
    model.targetMonthlyDividend <= 0
      ? `${model.durationYears}년 후 기준`
      : model.targetReachedInYears != null
        ? `목표 월 배당 ${model.targetReachedInYears}년차 달성`
        : model.targetReachedYear !== null
          ? `목표 월 배당 ${model.targetReachedYear}년 도달`
          : '기간 내 목표 미도달';

  return (
    <Shell>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize: 44, color: COLOR.surface, fontWeight: 700 }}>{holdingsLine}</div>
        <div style={{ display: 'flex', fontSize: 26, color: COLOR.brand100, fontWeight: 400, marginTop: 10 }}>
          {contributionLine}
        </div>
      </div>

      <div style={{ display: 'flex', width: '100%' }}>
        <StatCard
          label="예상 월 배당 (세후)"
          value={formatOgAmount(model.finalMonthlyDividend)}
          hint={`${model.durationYears}년 후`}
        />
        <div style={{ display: 'flex', width: 24 }} />
        <StatCard label="예상 최종 자산" value={formatOgAmount(model.finalAssetValue)} hint={targetLine} />
      </div>

      <div style={{ display: 'flex', fontSize: 22, color: COLOR.brand100, fontWeight: 400 }}>
        입력한 가정을 그대로 계산한 시뮬레이션 결과입니다. 투자 자문이 아닙니다.
      </div>
    </Shell>
  );
};

const DefaultCard = () => (
  <Shell>
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', fontSize: 64, color: COLOR.surface, fontWeight: 700 }}>{DEFAULT_HEADLINE}</div>
      <div style={{ display: 'flex', fontSize: 30, color: COLOR.brand100, fontWeight: 400, marginTop: 16 }}>
        {DEFAULT_SUBLINE}
      </div>
    </div>
    <div style={{ display: 'flex', width: '100%' }}>
      <StatCard label="포트폴리오" value="비중 조절" hint="종목별 비중과 재투자 가정" />
      <div style={{ display: 'flex', width: 24 }} />
      <StatCard label="계산" value="월 배당·자산" hint="세후 현금흐름과 목표 도달 시점" />
    </div>
    <div style={{ display: 'flex', fontSize: 22, color: COLOR.brand100, fontWeight: 400 }}>
      입력한 가정을 그대로 계산한 시뮬레이션 결과입니다. 투자 자문이 아닙니다.
    </div>
  </Shell>
);

/**
 * 요청 → 카드 모델. 못 읽으면 null → 기본 카드(절대 throw 하지 않는다 → 5xx 금지 계약).
 *
 * 우선순위: `?s=`(DB key, 더 풍부한 payload) → `?share=`(구 lz-string). 둘 다 있으면 s 우선이고,
 * s 조회가 부재/만료/미설정으로 null 이면 share 로 폴백한다(둘 다 실패면 null → 기본 카드).
 */
const resolveCardModel = async (searchParams: URLSearchParams): Promise<OgCardModel | null> => {
  // `?post=<id>`(포폴 갤러리 글) — 게시 시점에 굳은 sim_summary 를 그대로 읽어 카드를 그린다(재계산 없음).
  // 모델이 null(부재/비공개/board/malformed/env 미설정)이면 아래 s/share 폴백으로 자연 낙하 → 결국 기본 카드.
  const postId = searchParams.get('post');
  if (postId && POST_ID_PATTERN.test(postId)) {
    const source = await fetchPublicPostOgSource(postId);
    const model = summarizePostSimSummaryForOg(source?.simSummary, source?.title);
    if (model) return model;
  }

  const dbKey = searchParams.get('s');
  if (dbKey && DB_SHARE_KEY_PATTERN.test(dbKey)) {
    const envelope = await fetchSharedSnapshotByKey(dbKey);
    const model = summarizeSharedScenarioForOg(envelope?.scenario);
    if (model) return model;
  }
  return summarizeShareCodeForOg(searchParams.get('share'), decodeSharedScenario);
};

/** 같은 share 코드 → 항상 같은 이미지. 1년 immutable 로 박아서 함수 호출 자체를 없앤다. */
const CACHE_SCENARIO = 'public, immutable, no-transform, max-age=31536000';
/**
 * `?post=` 카드는 immutable 이면 안 된다 — 글을 수정하면 sim_summary 가 바뀌므로 1년 immutable 로 박으면
 * 옛 카드가 엣지에 박제된다. post-html 의 CACHE_POST 와 동일 정책(5분 신선도 / 7일 stale)으로 맞춰 수정이
 * 5분 내 미리보기에 반영되게 한다.
 */
const CACHE_POST_SCENARIO = 'public, max-age=0, s-maxage=300, stale-while-revalidate=604800';
/** 기본 카드는 코드 배포로 바뀔 수 있으니 하루만. */
const CACHE_DEFAULT = 'public, no-transform, max-age=86400';

/** 웹 표준 핸들러 — `test/api/og.test.tsx` 가 `handler(new Request(...))` 로 직접 호출한다. */
export async function handler(request: Request): Promise<Response> {
  const { searchParams, origin } = new URL(request.url);

  try {
    // 폰트 로드와 카드 모델 조회(?s= 는 네트워크)는 서로 독립 → 병렬로 지연을 줄인다.
    const [fonts, model] = await Promise.all([loadFonts(origin), resolveCardModel(searchParams)]);

    // post 카드(수정으로 sim_summary 가 바뀜)는 immutable 캐시를 쓰면 안 된다 → 소스를 판별해 정책을 가른다.
    const isPostCard = Boolean(searchParams.get('post'));

    const image = new ImageResponse(model ? <ScenarioCard model={model} /> : <DefaultCard />, {
      width: WIDTH,
      height: HEIGHT,
      fonts
    });

    /*
      ImageResponse 의 `headers` 옵션에 Cache-Control 을 주면 자기 기본값 뒤에 **덧붙는다**
      (`public, immutable, max-age=31536000, public, max-age=86400` 처럼 값이 두 번 들어간다).
      그러면 기본 카드까지 1년 immutable 로 굳어버리므로, 바디만 가져와 헤더를 새로 쓴다.

      🔴 바디는 **여기서 끝까지 읽는다.** Satori 는 스트림을 읽을 때 렌더하므로 `image.body` 를 그대로 넘기면
      렌더 오류가 이 try 밖(어댑터)에서 터져 302 폴백 대신 500 이 나간다(2026-12-10 실측 — 몇 달간 전부 500).
    */
    const png = await image.arrayBuffer();
    return new Response(png, {
      status: 200,
      headers: {
        'content-type': 'image/png',
        'cache-control': model ? (isPostCard ? CACHE_POST_SCENARIO : CACHE_SCENARIO) : CACHE_DEFAULT
      }
    });
  } catch (error) {
    // 폰트를 못 받았거나 Satori 가 실패한 경우. 5xx 대신 정적 OG 이미지로 넘긴다.
    console.error('[og] falling back to the static image', error);

    return new Response(null, {
      status: 302,
      headers: {
        Location: new URL(STATIC_OG_IMAGE, origin).toString(),
        'Cache-Control': 'public, no-transform, max-age=300'
      }
    });
  }
}

/** ⚠ Vercel 이 실제로 호출하는 진입점. 어댑터를 벗기면 무응답으로 되돌아간다(위 "런타임" 주석). */
export default toNodeHandler(handler);
