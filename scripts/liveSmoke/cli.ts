/**
 * 운영 상시 점검 실행기 (2026-12-14). `.github/workflows/live-smoke.yml` 이 **운영 배포 직후**와 6시간마다 부른다.
 *
 * ```sh
 * npm run smoke:live                                   # 운영(https://hungry-hippo.xyz)
 * LIVE_SMOKE_BASE=http://localhost:5199 npm run smoke:live   # 로컬 dev(rewrite 를 운영과 같은 의미로 재현한다)
 * ```
 *
 * 실패가 하나라도 있으면 종료 코드 1 — 워크플로가 빨개지고 `notify-refresh-failure.yml` 이 이슈·텔레그램으로 알린다.
 * 판정 규칙은 `liveSmoke.ts`(순수, 테스트됨). 여기는 무엇을 열지 고르고, 열고, 다시 한 번 시도하는 일만 한다.
 *
 * 🔴 저장소가 공개라 Actions 로그도 공개다. 주소와 판정만 찍고 응답 본문은 찍지 않는다(앞 60자 진단 제외).
 */
import process from 'node:process';

import {
  APP_ONLY_PATHS,
  STATIC_CHECKS,
  appShell,
  etfHoldingsShape,
  formatReport,
  htmlPage,
  jsonContract,
  sitemapLocs,
  xmlFeed,
  type Check,
  type CheckResult,
  type HttpResult
} from '.';

const LOG = '[live-smoke]';
const BASE = (process.env.LIVE_SMOKE_BASE ?? 'https://hungry-hippo.xyz').replace(/\/$/, '');
const CONCURRENCY = 6;
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 HungryHippoLiveSmoke';
const CRAWLER_UA = 'Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)';


const fetchOnce = async (path: string, crawler: boolean, timeoutMs: number): Promise<HttpResult> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(BASE + path, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'user-agent': crawler ? CRAWLER_UA : BROWSER_UA, 'cache-control': 'no-cache' }
    });
    return { status: response.status, contentType: response.headers.get('content-type') ?? '', text: await response.text() };
  } catch (error) {
    return { status: 0, contentType: '', text: `네트워크 실패: ${String(error)}` };
  } finally {
    clearTimeout(timer);
  }
};

/**
 * 한 번 실패하면 **한 번만** 다시 연다. 외부 출처(시세·지표)는 순간적으로 막힐 수 있고, 그 한 번으로
 * 알림이 울리면 곧 아무도 알림을 안 본다. 두 번 연속 실패만 고장으로 친다.
 */
const run = async (check: Check): Promise<CheckResult> => {
  const timeoutMs = check.timeoutMs ?? 45_000;
  let problems = check.judge(await fetchOnce(check.path, check.crawler ?? false, timeoutMs));
  if (problems.length) problems = check.judge(await fetchOnce(check.path, check.crawler ?? false, timeoutMs));
  return { check, problems };
};

const toPath = (url: string): string => {
  const parsed = new URL(url);
  return parsed.pathname + parsed.search;
};

async function buildChecks(): Promise<Check[]> {
  const checks: Check[] = [...STATIC_CHECKS];

  // 사이트맵이 공개 지면의 정본이다 — 종목·가이드·목록·글이 늘면 점검도 저절로 는다.
  const index = await fetchOnce('/sitemap.xml', true, 45_000);
  const childMaps = sitemapLocs(index.text);
  for (const childUrl of childMaps) {
    const child = await fetchOnce(toPath(childUrl), true, 45_000);
    const locs = sitemapLocs(child.text);
    checks.push({ group: '피드', name: `사이트맵 ${toPath(childUrl)}`, path: toPath(childUrl), judge: xmlFeed('url', 1), crawler: true });
    for (const loc of locs) checks.push({ group: '공개 지면(사이트맵)', name: toPath(loc), path: toPath(loc), judge: htmlPage, crawler: true });
  }

  for (const path of APP_ONLY_PATHS) checks.push({ group: '앱 전용 화면', name: path, path, judge: appShell });

  // ETF 보유종목 — 겹침 도구가 읽는 정적 파일. 색인이 "보유 있음"이라고 한 것은 전부 열려야 한다.
  const etfIndex = await fetchOnce('/data/etf-holdings/index.json', false, 45_000);
  checks.push({
    group: '정적 데이터',
    name: 'ETF 보유종목 색인',
    path: '/data/etf-holdings/index.json',
    judge: jsonContract((body) => (Array.isArray(body.etfs) && body.etfs.length > 0 ? [] : ['etfs 가 비었다']))
  });
  try {
    const parsed = JSON.parse(etfIndex.text) as { etfs?: { ticker: string; hasHoldings?: boolean }[] };
    for (const etf of parsed.etfs ?? []) {
      if (!etf.hasHoldings) continue;
      const path = `/data/etf-holdings/${etf.ticker}.json`;
      checks.push({ group: '정적 데이터', name: etf.ticker, path, judge: jsonContract(etfHoldingsShape) });
    }
  } catch {
    // 색인 판정이 따로 빨개진다.
  }

  return checks;
}

async function main(): Promise<void> {
  console.log(`${LOG} 대상 ${BASE}`);
  const checks = await buildChecks();
  // 원천이 비면 점검이 "전부 통과"로 거짓말한다 — 사이트맵이 안 왔으면 그 자체가 고장이다.
  const pages = checks.filter((check) => check.group === '공개 지면(사이트맵)').length;
  if (pages < 50) {
    console.error(`${LOG} 사이트맵에서 공개 지면을 ${pages}개밖에 못 찾았다 — 사이트맵이 깨졌거나 사이트가 응답하지 않는다.`);
    process.exit(1);
  }

  const queue = [...checks];
  const results: CheckResult[] = [];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let next = queue.shift(); next; next = queue.shift()) results.push(await run(next));
    })
  );
  results.sort((a, b) => checks.indexOf(a.check) - checks.indexOf(b.check));

  const { text, failed } = formatReport(results);
  console.log(text);
  if (failed > 0) process.exit(1);
}

main().catch((error) => {
  console.error(`${LOG} 실행 실패: ${String(error)}`);
  process.exit(1);
});
