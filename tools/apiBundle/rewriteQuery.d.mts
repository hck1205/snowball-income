/**
 * `rewriteQuery.mjs` 의 타입 선언 — `vite.config.ts` 와 테스트(TypeScript)가 같은 함수를 쓰도록.
 */
export declare function applyRewriteQuery(requestQuery: string | undefined, destinationQuery: string | undefined): string;
export declare function reservedRewriteKeys(destination: string): string[];
