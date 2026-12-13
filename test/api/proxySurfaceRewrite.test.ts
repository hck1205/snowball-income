// @vitest-environment node — DOM 을 쓰지 않는 순수 테스트 (기준: vitest.config.ts)
import { describe, expect, it, vi } from 'vitest';

/**
 * 프록시 묶음의 **surface 중복** 회귀 (2026-12-14 사용자 신고: 시장 온도 "지표를 받지 못했습니다").
 *
 * 화면은 `/api/market-indices?surface=pulse` 를 부르고, vercel.json rewrite 는 그것을
 * `/api/proxy?surface=market-indices` 로 보내며 surface 를 하나 더 붙인다. 그래서 핸들러가 받는 URL 에는
 * surface 가 **둘** 있다. 예전에는 둘 다 `get`(첫 값)만 읽어 온도 요청이 지수 응답으로 떨어졌다.
 * 하위 핸들러는 스텁으로 바꿔 배선만 본다 — 네트워크는 나가지 않는다.
 */
vi.mock('@/server/handlers/MarketPulse/MarketPulse', () => ({
  handler: async () => new Response(JSON.stringify({ kind: 'pulse' }))
}));
vi.mock('@/server/handlers/Fx/Fx', () => ({ handler: async () => new Response(JSON.stringify({ kind: 'fx' })) }));
vi.mock('@/server/handlers/Unfurl/Unfurl', () => ({ handler: async () => new Response('{}') }));
vi.mock('@/server/handlers/Wake/Wake', () => ({ handler: async () => new Response('{}') }));

const { handler: proxyHandler } = await import('@/server/handlers/Proxy/Proxy');
const { handler: marketIndicesHandler } = await import('@/server/handlers/MarketIndices/MarketIndices');

const kindOf = async (response: Response) => ((await response.json()) as { kind?: string }).kind;

describe('프록시 surface 중복', () => {
  it('rewrite 가 앞에 붙인 surface 와 호출자의 pulse 가 같이 와도 시장 온도로 간다 (dev 순서)', async () => {
    const response = await proxyHandler(new Request('https://x.test/api/proxy?surface=market-indices&surface=pulse'));
    expect(await kindOf(response)).toBe('pulse');
  });

  it('순서가 뒤집혀도 시장 온도로 간다 (배포 플랫폼이 쿼리를 어떤 순서로 합칠지 기대지 않는다)', async () => {
    const response = await proxyHandler(new Request('https://x.test/api/proxy?surface=pulse&surface=market-indices'));
    expect(await kindOf(response)).toBe('pulse');
  });

  it('pulse 가 없으면 지수 핸들러로 남는다 (온도로 새지 않는다)', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 500 }));
    const response = await marketIndicesHandler(new Request('https://x.test/api/proxy?surface=market-indices'));
    expect(await kindOf(response)).toBeUndefined();
    vi.unstubAllGlobals();
  });

  it('다른 묶음 지면도 그대로 찾는다', async () => {
    const response = await proxyHandler(new Request('https://x.test/api/proxy?surface=fx'));
    expect(await kindOf(response)).toBe('fx');
  });
});
