// @vitest-environment node — DOM 을 쓰지 않는 순수 테스트 (기준: vitest.config.ts)
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildMarketPulse } from '@/server/handlers/MarketPulse';
import { normalizeFredApiKey, parseFredApiJson } from '@/shared/lib/marketPulse';

/**
 * FRED 공식 API 경로 (2026-12-14). 공개 CSV 는 Vercel 데이터센터에서 답하지 않아 운영에서 FRED 지표 다섯이 늘 비어 있었다.
 * 키(FRED_API_KEY)가 있으면 공식 API 만, 없으면 공개 CSV — 네트워크는 스텁이다.
 */
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('parseFredApiJson', () => {
  it('관측값을 숫자로 읽고 결측(.)은 버린다 — 0 으로 만들지 않는다', () => {
    const text = JSON.stringify({ observations: [{ date: '2026-12-09', value: '4.90' }, { date: '2026-12-10', value: '.' }, { date: '2026-12-11', value: '4.93' }] });
    expect(parseFredApiJson(text)).toEqual([
      { date: '2026-12-09', value: 4.9 },
      { date: '2026-12-11', value: 4.93 }
    ]);
  });

  it('오류 JSON·HTML 은 빈 배열이다 (호출부가 "원자료를 읽지 못함"으로 다룬다)', () => {
    expect(parseFredApiJson(JSON.stringify({ error_code: 400, error_message: 'Bad Request.  The value for variable api_key is not registered.' }))).toEqual([]);
    expect(parseFredApiJson('<html>blocked</html>')).toEqual([]);
  });
});

describe('normalizeFredApiKey', () => {
  it('Bearer·공백·따옴표를 떼어 낸다', () => {
    expect(normalizeFredApiKey('  Bearer abc123  ')).toBe('abc123');
    expect(normalizeFredApiKey('"abc123"')).toBe('abc123');
    expect(normalizeFredApiKey('bearer abc123')).toBe('abc123');
  });

  it('비었으면 없음으로 본다', () => {
    expect(normalizeFredApiKey(undefined)).toBeUndefined();
    expect(normalizeFredApiKey('   ')).toBeUndefined();
    expect(normalizeFredApiKey('Bearer ')).toBeUndefined();
  });
});

/** 요청 주소를 기록하는 fetch 스텁. FRED 는 이 주소의 종류에 따라 응답한다. */
const stubUpstream = () => {
  const calls: string[] = [];
  vi.stubGlobal('fetch', async (input: string | URL) => {
    const url = String(input);
    calls.push(url);
    if (url.startsWith('https://api.stlouisfed.org/')) {
      return new Response(JSON.stringify({ observations: [{ date: '2026-12-10', value: '3.76' }, { date: '2026-12-11', value: '3.80' }] }));
    }
    if (url.includes('fredgraph.csv')) return new Response('observation_date,X\n2026-12-11,1.5\n');
    return new Response('', { status: 503 });
  });
  return calls;
};

describe('buildMarketPulse 의 FRED 경로', () => {
  it('🔴 FRED 요청에는 UA 를 붙인다 — Node 기본 UA 는 데이터센터에서 답을 못 받는다(운영 실측)', async () => {
    for (const key of ['testkey', '']) {
      vi.stubEnv('FRED_API_KEY', key);
      const seen: (string | null)[] = [];
      vi.stubGlobal('fetch', async (input: string | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('stlouisfed.org')) seen.push(new Headers(init?.headers).get('user-agent'));
        return new Response('', { status: 503 });
      });
      await buildMarketPulse();
      // 키가 있으면 503 에 CSV 로 한 번 더 간다 — 그 요청에도 UA 가 실려야 한다
      expect(seen).toHaveLength(key ? 10 : 5);
      expect(seen.every((ua) => typeof ua === 'string' && ua.includes('HungryHippoBot'))).toBe(true);
    }
  });

  it('🔴 키가 있으면 공식 API 만 부르고 공개 CSV 는 부르지 않는다', async () => {
    vi.stubEnv('FRED_API_KEY', 'Bearer testkey');
    const calls = stubUpstream();
    const { snapshot } = await buildMarketPulse();

    const fredApi = calls.filter((url) => url.startsWith('https://api.stlouisfed.org/'));
    expect(fredApi).toHaveLength(5);
    expect(calls.some((url) => url.includes('fredgraph.csv'))).toBe(false);
    // Bearer 를 떼고 실었는가, 11년 구간만 받는가
    const first = new URL(fredApi[0]);
    expect(first.searchParams.get('api_key')).toBe('testkey');
    expect(first.searchParams.get('file_type')).toBe('json');
    expect(first.searchParams.get('observation_start')).toMatch(/^\d{4}-\d{2}-01$/);

    const hy = snapshot.indicators.find((indicator) => indicator.id === 'hy-spread');
    expect(hy?.observation).toEqual({ value: 3.8, asOf: '2026-12-11' });
  });

  it('키가 없으면 공개 CSV 로 받는다 (로컬 dev)', async () => {
    vi.stubEnv('FRED_API_KEY', '');
    const calls = stubUpstream();
    await buildMarketPulse();
    expect(calls.filter((url) => url.includes('fredgraph.csv'))).toHaveLength(5);
    expect(calls.some((url) => url.startsWith('https://api.stlouisfed.org/'))).toBe(false);
  });

  it('🔴 공식 API 가 키를 거절하면(400) 공개 CSV 로 받는다 — 운영 실측(2026-12-14)', async () => {
    vi.stubEnv('FRED_API_KEY', 'secretkey');
    const calls: string[] = [];
    vi.stubGlobal('fetch', async (input: string | URL) => {
      const url = String(input);
      calls.push(url);
      if (url.startsWith('https://api.stlouisfed.org/')) return new Response('{"error_code":400}', { status: 400 });
      if (url.includes('fredgraph.csv')) return new Response('observation_date,X\n2026-12-11,1.5\n');
      return new Response('', { status: 503 });
    });
    const { snapshot } = await buildMarketPulse();
    expect(calls.filter((url) => url.includes('fredgraph.csv'))).toHaveLength(5);
    const hy = snapshot.indicators.find((indicator) => indicator.id === 'hy-spread');
    expect(hy?.observation).toEqual({ value: 1.5, asOf: '2026-12-11' });
    expect(JSON.stringify(snapshot)).not.toContain('secretkey');
  });

  it('둘 다 실패하면 지표는 비고 사유가 남는다 — 키가 화면·사유에 새지 않는다', async () => {
    vi.stubEnv('FRED_API_KEY', 'secretkey');
    vi.stubGlobal('fetch', async (input: string | URL) =>
      String(input).startsWith('https://api.stlouisfed.org/') ? new Response('{"error_code":400}', { status: 400 }) : new Response('', { status: 503 })
    );
    const { snapshot } = await buildMarketPulse();
    const hy = snapshot.indicators.find((indicator) => indicator.id === 'hy-spread');
    expect(hy?.observation).toBeNull();
    expect(hy?.unavailableReason).toBeTruthy();
    expect(JSON.stringify(snapshot)).not.toContain('secretkey');
  });

  it('🔴 공식 API 가 대기 초과면 CSV 로 되돌아가지 않는다 — 두 대기가 합쳐지면 함수 한도를 넘는다', async () => {
    vi.stubEnv('FRED_API_KEY', 'secretkey');
    const calls: string[] = [];
    vi.stubGlobal('fetch', async (input: string | URL) => {
      const url = String(input);
      calls.push(url);
      if (url.startsWith('https://api.stlouisfed.org/')) throw Object.assign(new Error('aborted'), { name: 'AbortError' });
      return new Response('', { status: 503 });
    });
    await buildMarketPulse();
    expect(calls.some((url) => url.includes('fredgraph.csv'))).toBe(false);
  });
});
