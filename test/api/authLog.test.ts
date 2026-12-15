import { afterEach, describe, expect, it, vi } from 'vitest';
import { logAuthFailure } from '@/shared/lib/server';

/**
 * OAuth 로그인 실패 기록기 — 진짜 실패만 남기고 가짜는 남기지 않는다.
 * 운영 상시 점검이 GET→405 로 함수 생존을 보는데, 그것이 "로그인 실패"로 찍혀 Vercel 오류 로그를 오염시켰다(2026-12-15).
 */
describe('logAuthFailure', () => {
  afterEach(() => vi.restoreAllMocks());

  it('실패 응답은 상태와 에러 코드를 남긴다', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await logAuthFailure('kakao-auth', new Response('{"error":"exchange_failed"}', { status: 502 }));
    expect(spy).toHaveBeenCalledWith('[kakao-auth] 로그인 실패 status=502 {"error":"exchange_failed"}');
  });

  it('🔴 405(잘못된 방식)는 로그인 시도가 아니라 남기지 않는다 — 운영 점검의 생존 확인', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const response = new Response('{"error":"method_not_allowed"}', { status: 405 });
    expect(await logAuthFailure('naver-auth', response)).toBe(response);
    expect(spy).not.toHaveBeenCalled();
  });

  it('🔴 성공 응답은 찍지 않는다 — 본문에 token_hash 가 있다', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await logAuthFailure('kakao-auth', new Response('{"token_hash":"secret"}', { status: 200 }));
    expect(spy).not.toHaveBeenCalled();
  });
});
