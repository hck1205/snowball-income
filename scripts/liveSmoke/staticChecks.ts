/**
 * 네트워크 없이 정해지는 점검 — 데이터 API 계약 · 함수 생존 · 피드, 그리고 사이트맵 밖의 앱 전용 화면.
 *
 * 🔴 **앱이 실제로 부르는 주소 상수를 그대로 쓴다**(FX_ENDPOINT 등). 점검용 주소를 따로 적으면 앱이 주소를
 * 바꿔도 점검은 옛 주소를 계속 초록으로 본다 — 시장 온도 고장이 정확히 "앱이 보내는 것"과 "검사가 보는 것"의
 * 어긋남이었다. 새 API 를 부르기 시작하면 `test/liveSmoke/liveSmokeCoverage.test.ts` 가 여기 등록을 강제한다.
 */
import { FX_ENDPOINT } from '@/shared/lib/fx';
import { MARKET_INDICES_ENDPOINT } from '@/shared/lib/marketIndices';
import { ACCOUNT_DELETE_ENDPOINT, MARKET_PULSE_ENDPOINT } from '@/shared/constants/apiEndpoints';

import { fxShape, jsonContract, marketIndicesShape, marketPulseShape, unfurlShape, xmlFeed, type Check, type HttpResult } from './liveSmoke';

/**
 * 사이트맵에 일부러 넣지 않은 **앱 전용 화면**(로그인·작성·개인 화면). 사이트맵이 나머지 전부를 준다.
 * ⚠ 새 앱 전용 화면을 만들면 여기 한 줄 — 빠뜨리면 `liveSmokeCoverage.test.ts` 가 빨개진다.
 */
export const APP_ONLY_PATHS = [
  '/ledger',
  '/community',
  '/community/profile',
  '/community/my-posts',
  '/community/portfolio/write',
  '/community/board/write',
  '/community/firenow/share'
];

export const STATIC_CHECKS: readonly Check[] = [
  { group: '데이터 API', name: '환율', path: FX_ENDPOINT, judge: jsonContract(fxShape) },
  { group: '데이터 API', name: '주요 지수', path: MARKET_INDICES_ENDPOINT, judge: jsonContract(marketIndicesShape) },
  { group: '데이터 API', name: '시장 온도', path: MARKET_PULSE_ENDPOINT, judge: jsonContract(marketPulseShape), timeoutMs: 90_000 },
  { group: '데이터 API', name: '링크 미리보기', path: `/api/unfurl?url=${encodeURIComponent('https://www.naver.com')}`, judge: jsonContract(unfurlShape) },
  {
    group: '데이터 API',
    name: '기본 공유 이미지',
    path: '/api/og',
    judge: (result) => (result.status === 200 && /^image\//.test(result.contentType) ? [] : [`HTTP ${result.status} ${result.contentType}`])
  },
  // POST 전용 함수 — GET 에 405 면 함수가 배포돼 살아 있다는 뜻이다. 404(빠짐)·500(부팅 실패)이 고장이다.
  ...[
    ['카카오 로그인', '/api/kakao-auth'],
    ['네이버 로그인', '/api/naver-auth'],
    ['계정 삭제', ACCOUNT_DELETE_ENDPOINT]
  ].map(([name, path]) => ({
    group: '함수 생존',
    name,
    path,
    judge: (result: HttpResult) => (result.status === 405 ? [] : [`HTTP ${result.status} (기대 405 — 함수가 빠졌거나 부팅에 실패했다)`])
  })),
  { group: '피드', name: 'RSS', path: '/rss.xml', judge: xmlFeed('item', 1), crawler: true },
  { group: '피드', name: '사이트맵 색인', path: '/sitemap.xml', judge: xmlFeed('sitemap', 2), crawler: true }
];
