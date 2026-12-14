/**
 * 운영 상시 점검 — **배포된 사이트의 모든 기능을 실제로 불러 본다** (2026-12-14 사용자 요청: "앞으로 이런 버그가
 * 절대 발생하지 않도록, 모든 기능들에 대해서").
 *
 * ## 왜 필요한가
 * 시장 온도가 운영에서만 죽어 있었다. 단위 테스트·dev 서버·CI 는 전부 초록이었다 — 셋 다 "운영과 같다고 믿은
 * 가정" 위에서 돌았기 때문이다(rewrite 쿼리 합치기 의미가 달랐다). 가정이 아니라 **배포된 결과**를 보는 층이
 * 없었다. 이 모듈이 그 층이다: 사용자가 여는 주소를 그대로 열고, 응답의 **모양**까지 확인한다.
 *
 * ## 무엇을 보나 (원천은 전부 코드·운영 사이트맵에서 유도 — 손으로 적은 목록이 낡아 구멍이 되지 않게)
 *  1. 데이터 API 계약 — 앱이 실제로 부르는 주소 상수(FX_ENDPOINT 등)를 그대로 쓴다. 숫자의 범위·배열 길이까지.
 *  2. 사이트맵의 **모든 URL**(페이지·종목·가이드·목록·글) — 200 · 제목 · 치환 안 된 토큰/NaN 없음.
 *     크롤러 UA(네이버 Yeti)로 연다 — 유입이 네이버뿐이라 그 봇이 받는 HTML 이 곧 매출이다.
 *  3. 사이트맵에 없는 앱 전용 화면(로그인·글쓰기 등) — 앱 셸이 뜨는지.
 *  4. ETF 보유종목 정적 데이터 — 보유가 있다고 표시된 파일 전부.
 *  5. 함수가 살아 있는지 — POST 전용 함수는 GET 에 405 로 답해야 한다(404·500 이면 배포가 깨진 것).
 *
 * 이 파일은 **순수 판정**만 담는다(테스트가 픽스처로 부른다). 네트워크·종료 코드는 `cli.ts`.
 */

export type Problem = string;

export type HttpResult = { status: number; contentType: string; text: string };

export type Check = {
  group: string;
  name: string;
  path: string;
  /** 문제 목록을 돌려준다. 빈 배열이면 통과. */
  judge: (result: HttpResult) => Problem[];
  /** 크롤러 UA 로 열지(HTML 지면) — 기본은 일반 브라우저 UA. */
  crawler?: boolean;
  timeoutMs?: number;
};

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const expectStatus = (result: HttpResult, status: number): Problem[] => (result.status === status ? [] : [`HTTP ${result.status} (기대 ${status})`]);

/**
 * JSON 계약 판정기를 만든다. `shape` 가 문제 목록을 돌려준다.
 * ⚠ HTML 이 200 으로 오는 경우를 따로 잡는다 — 함수가 빠지면 SPA 폴백이 index.html 을 200 으로 주고,
 *   상태코드만 보면 통과해 버린다(2026-08-23 dev 에서 실제로 그렇게 다섯 기능이 조용히 죽어 있었다).
 */
export const jsonContract =
  (shape: (body: Record<string, unknown>) => Problem[]) =>
  (result: HttpResult): Problem[] => {
    const status = expectStatus(result, 200);
    if (status.length) return status;
    const body = parseJson(result.text);
    if (!isRecord(body)) return [`JSON 이 아니다(${result.contentType || '형식 없음'}): ${result.text.slice(0, 60)}`];
    return shape(body);
  };

const finitePositive = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0;

export const fxShape = (body: Record<string, unknown>): Problem[] =>
  finitePositive(body.rate) && body.rate > 500 && body.rate < 5000 ? [] : [`환율 rate 가 범위 밖: ${String(body.rate)}`];

export const marketIndicesShape = (body: Record<string, unknown>): Problem[] => {
  const indices = Array.isArray(body.indices) ? body.indices : undefined;
  if (!indices) return ['indices 배열이 없다 — 다른 응답(예: 시장 온도)이 왔을 수 있다'];
  const priced = indices.filter((entry) => isRecord(entry) && finitePositive(entry.price));
  // 지수 하나가 출처에서 잠깐 빠지는 것은 화면이 견딘다. 절반 넘게 비면 고장이다.
  return priced.length * 2 >= Math.max(indices.length, 1) && priced.length > 0
    ? []
    : [`가격 있는 지수 ${priced.length}/${indices.length}`];
};

export const marketPulseShape = (body: Record<string, unknown>): Problem[] => {
  const indicators = Array.isArray(body.indicators) ? body.indicators : undefined;
  if (!indicators) return ['indicators 배열이 없다 — 지수 응답이 왔다면 요청 키가 rewrite 에 덮어써진 것이다'];
  const valued = indicators.filter((entry) => isRecord(entry) && isRecord(entry.observation) && typeof entry.observation.value === 'number');
  return valued.length * 2 >= Math.max(indicators.length, 1) && valued.length > 0 ? [] : [`값 있는 지표 ${valued.length}/${indicators.length}`];
};

export const unfurlShape = (body: Record<string, unknown>): Problem[] =>
  typeof body.title === 'string' && body.title.length > 0 ? [] : ['링크 미리보기 title 이 없다'];

/** HTML 지면 판정 — 사이트맵의 모든 URL 에 쓴다. */
export const htmlPage = (result: HttpResult): Problem[] => {
  const problems = expectStatus(result, 200);
  if (problems.length) return problems;
  if (!/text\/html/.test(result.contentType)) problems.push(`HTML 이 아니다: ${result.contentType}`);
  if (!/<title>[^<]{2,}<\/title>/.test(result.text)) problems.push('<title> 이 없다');
  const token = result.text.match(/\{\{[A-Za-z]+\}\}/);
  if (token) problems.push(`치환 안 된 토큰 ${token[0]}`);
  if (/>\s*(NaN|undefined|null)\s*</.test(result.text) || /NaN(원|%)/.test(result.text)) problems.push('NaN/undefined 가 화면 글자로 나온다');
  return problems;
};

/** 앱 전용 화면 — 앱 셸이 떠야 한다(내용은 브라우저가 그린다). */
export const appShell = (result: HttpResult): Problem[] => {
  const problems = expectStatus(result, 200);
  if (problems.length) return problems;
  return /<div id="root"/.test(result.text) ? [] : ['앱 셸(<div id="root">)이 없다'];
};

export const xmlFeed =
  (tag: string, min: number) =>
  (result: HttpResult): Problem[] => {
    const problems = expectStatus(result, 200);
    if (problems.length) return problems;
    const count = (result.text.match(new RegExp(`<${tag}>`, 'g')) ?? []).length;
    return count >= min ? [] : [`<${tag}> ${count}개 (최소 ${min})`];
  };

export const etfHoldingsShape = (body: Record<string, unknown>): Problem[] =>
  Array.isArray(body.holdings) && body.holdings.length > 0 ? [] : ['holdings 가 비었다'];

/** 사이트맵 XML 에서 URL 을 뽑는다. */
export const sitemapLocs = (xml: string): string[] => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1]);

export type CheckResult = { check: Check; problems: Problem[] };

/** 사람이 읽는 요약. 공개 로그에 찍히므로 비밀·사용자 데이터를 담지 않는다(주소와 판정만). */
export const formatReport = (results: CheckResult[]): { text: string; failed: number } => {
  const groups = [...new Set(results.map((result) => result.check.group))];
  const lines: string[] = [];
  let failed = 0;
  for (const group of groups) {
    const inGroup = results.filter((result) => result.check.group === group);
    const bad = inGroup.filter((result) => result.problems.length > 0);
    failed += bad.length;
    lines.push(`${bad.length ? '✗' : '✓'} [${group}] ${inGroup.length - bad.length}/${inGroup.length}`);
    for (const result of bad) lines.push(`    ✗ ${result.check.name} (${result.check.path}) — ${result.problems.join(' · ')}`);
  }
  lines.push(`총 ${results.length}건 · 실패 ${failed}건`);
  return { text: lines.join('\n'), failed };
};
