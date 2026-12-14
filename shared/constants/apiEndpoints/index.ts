/**
 * 화면이 부르는 `/api/*` 주소 중 화면 폴더(pages/)에 있던 것들 — **의존성 0 의 리프**다 (2026-12-14).
 *
 * 왜 여기로 옮겼나: 운영 상시 점검(scripts/liveSmoke)이 **앱이 실제로 부르는 주소를 그대로** 써야 한다
 * (점검이 주소를 따로 적으면 앱이 바꿔도 점검은 옛 주소를 초록으로 본다 — 시장 온도 고장의 모양). 그런데 화면
 * 폴더를 import 하면 React 컴포넌트까지 끌려와 스크립트 타입체크가 깨진다. 그래서 주소만 여기 두고 화면·점검이
 * 같이 읽는다. ⚠ 이 파일에 import 를 넣지 마라 — 리프여야 어디서든 가볍게 읽힌다.
 */

/**
 * 시장 온도 응답 주소.
 *
 * 🔴 분기 키는 view 다 — surface 가 아니다(2026-12-14 사용자 신고: "지표를 받지 못했습니다").
 * /api/market-indices 는 vercel.json rewrite 로 /api/proxy?surface=market-indices 에 합쳐지는데,
 * Vercel 은 rewrite 목적지의 쿼리를 요청 쿼리 **위에 덮어쓴다.** 예전처럼 surface=pulse 를 보내면
 * 그 값이 지워져 지수 응답이 왔다. 목적지가 쓰지 않는 이름이어야 살아남는다
 * (test/api/rewriteQueryCollision.test.ts 가 전 rewrite 에 대해 잠근다).
 */
export const MARKET_PULSE_ENDPOINT = '/api/market-indices?view=pulse';

/** 회원 탈퇴 — POST 전용(GET 에는 405). 클라이언트 흐름은 pages/Community/CommunityProfilePage/hooks/accountDeletion.ts. */
export const ACCOUNT_DELETE_ENDPOINT = '/api/account-delete';
