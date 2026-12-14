// @vitest-environment node — DOM 을 쓰지 않는 순수 테스트 (기준: vitest.config.ts)
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

/**
 * 시장 온도 요청이 **rewrite 를 지나서도** 시장 온도로 가는가 (2026-12-14 사용자 신고: "지표를 받지 못했습니다").
 *
 * 화면은 MARKET_PULSE_ENDPOINT(/api/market-indices?…)를 부르고, vercel.json rewrite 는 그것을
 * /api/proxy?surface=market-indices 로 보낸다. 🔴 Vercel 은 목적지 쿼리로 같은 이름의 요청 쿼리를 **덮어쓴다**
 * (운영 실측: 화면이 보낸 surface=pulse 가 지워져 지수 응답이 왔다). 1차 수정(#444)은 두 값이 "함께 온다"고
 * 가정한 테스트를 통과했지만 운영에서는 그대로였다 — 그래서 여기서는 vercel.json 을 읽어 **실제 rewrite 의미**로
 * 주소를 만든 뒤 핸들러에 넣는다. 하위 핸들러는 스텁이라 네트워크는 나가지 않는다.
 */
vi.mock('@/server/handlers/MarketPulse/MarketPulse', () => ({
  handler: async () => new Response(JSON.stringify({ kind: 'pulse' }))
}));
vi.mock('@/server/handlers/Fx/Fx', () => ({ handler: async () => new Response(JSON.stringify({ kind: 'fx' })) }));
vi.mock('@/server/handlers/Unfurl/Unfurl', () => ({ handler: async () => new Response('{}') }));
vi.mock('@/server/handlers/Wake/Wake', () => ({ handler: async () => new Response('{}') }));

const { handler: proxyHandler } = await import('@/server/handlers/Proxy/Proxy');
const { handler: marketIndicesHandler } = await import('@/server/handlers/MarketIndices/MarketIndices');
const { MARKET_PULSE_ENDPOINT } = await import('@/pages/MarketPulse/hooks');

const kindOf = async (response: Response) => ((await response.json()) as { kind?: string }).kind;

/** vercel.json 의 /api/* rewrite 를 Vercel 의미(목적지 쿼리가 덮어씀)로 적용한다. */
const applyVercelRewrite = (clientUrl: string): string => {
  const config = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8')) as {
    rewrites: { source: string; destination: string }[];
  };
  const [path, query] = clientUrl.split('?');
  const rule = config.rewrites.find((entry) => entry.source === path);
  if (!rule) return clientUrl;
  const [destinationPath, destinationQuery] = rule.destination.split('?');
  const merged = new URLSearchParams(query);
  for (const [key, value] of new URLSearchParams(destinationQuery)) merged.set(key, value);
  return `${destinationPath}?${merged.toString()}`;
};

describe('시장 온도 요청의 rewrite 통과', () => {
  it('화면이 부르는 주소가 rewrite 를 지나도 시장 온도로 간다', async () => {
    const rewritten = applyVercelRewrite(MARKET_PULSE_ENDPOINT);
    expect(rewritten.startsWith('/api/proxy?')).toBe(true);
    expect(await kindOf(await proxyHandler(new Request(`https://x.test${rewritten}`)))).toBe('pulse');
  });

  it('화면 주소는 rewrite 목적지가 쓰는 쿼리 이름을 쓰지 않는다 (덮어써져 사라지므로)', () => {
    const rule = applyVercelRewrite('/api/market-indices');
    const destinationKeys = [...new URLSearchParams(rule.split('?')[1]).keys()];
    const clientKeys = [...new URLSearchParams(MARKET_PULSE_ENDPOINT.split('?')[1]).keys()];
    expect(clientKeys.filter((key) => destinationKeys.includes(key))).toEqual([]);
  });

  it('프록시를 직접 부르며 surface 를 둘 보내도 순서와 무관하게 시장 온도로 간다', async () => {
    for (const query of ['surface=market-indices&surface=pulse', 'surface=pulse&surface=market-indices']) {
      expect(await kindOf(await proxyHandler(new Request(`https://x.test/api/proxy?${query}`)))).toBe('pulse');
    }
  });

  it('pulse 표시가 없으면 지수 핸들러로 남는다 (온도로 새지 않는다)', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 500 }));
    const response = await marketIndicesHandler(new Request('https://x.test/api/proxy?surface=market-indices'));
    expect(await kindOf(response)).toBeUndefined();
    vi.unstubAllGlobals();
  });

  it('다른 묶음 지면도 그대로 찾는다', async () => {
    expect(await kindOf(await proxyHandler(new Request('https://x.test/api/proxy?surface=fx')))).toBe('fx');
  });
});
