/**
 * vercel.json rewrite 의 **쿼리 합치기 의미** — 한 곳에서만 정의한다 (2026-12-14).
 *
 * 🔴 Vercel 은 rewrite 목적지에 적힌 쿼리로 **같은 이름의 요청 쿼리를 덮어쓴다.**
 *    `/api/market-indices` → `/api/proxy?surface=market-indices` 인데 화면이 `surface=pulse` 를 보내면
 *    pulse 는 지워진다. 예전 dev 서버는 둘을 이어 붙여(`surface=market-indices&surface=pulse`) 이 고장을
 *    재현하지 못했고, 시장 온도가 운영에서만 죽었다(#444 는 dev 의미를 믿고 고쳐 효과가 없었다 → #445).
 *
 * 그래서 dev 서버(`vite.config.ts`)와 테스트(`test/api/rewriteQueryCollision.test.ts` 등)가 **이 함수 하나**를
 * 같이 쓴다. 한쪽만 다른 의미로 합치면 "dev·테스트는 초록, 운영은 고장"이 그대로 재발한다.
 *
 * ⚠ `tools/` 는 빌드 없이 node 가 직접 실행하므로 `.mjs` 다(선언은 `rewriteQuery.d.mts`).
 */

/**
 * @param {string | undefined} requestQuery    요청 URL 의 `?` 뒤(없으면 빈 값)
 * @param {string | undefined} destinationQuery rewrite 목적지의 `?` 뒤(없으면 빈 값)
 * @returns {string} 합친 쿼리(앞의 `?` 없음). 목적지 키가 이긴다.
 */
export function applyRewriteQuery(requestQuery, destinationQuery) {
  const merged = new URLSearchParams(requestQuery ?? '');
  for (const [key, value] of new URLSearchParams(destinationQuery ?? '')) merged.set(key, value);
  return merged.toString();
}

/**
 * rewrite 목적지 쿼리가 쓰는 키 이름들 — 요청이 이 이름을 쓰면 **덮어써져 사라진다.**
 * `:param` 자리값(`name=:name`)도 키 이름은 그대로 덮어쓰므로 함께 센다.
 * @param {string} destination 예: `/api/proxy?surface=market-indices`
 * @returns {string[]}
 */
export function reservedRewriteKeys(destination) {
  const query = destination.split('?')[1] ?? '';
  return [...new URLSearchParams(query).keys()];
}
