// @vitest-environment node — 실제 Satori 렌더를 돌린다 (DOM 불필요)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ImageResponse } from '@vercel/og';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { disableGsub, handler } from '@/server/handlers/Og';
import { apiRequest, restoreApiTestEnvironment, stubFetchRoutes, TEST_ORIGIN } from './apiHarness';

/**
 * OG 카드 서체 회귀(2026-12-10) — 몇 달 동안 **모든** OG 이미지가 500 이었다.
 *
 * Wanted Sans otf 의 GSUB(lookupType 6 · substFormat 1)를 Satori 가 못 읽어, 라틴 글자가 든 텍스트에서 죽었다.
 * og.test.tsx 는 비용 때문에 렌더를 안 돌리므로 이 결함을 못 잡았다. 여기서는 **배포에 실리는 바로 그 otf**
 * (npm `wanted-sans`, 빌드가 dist/fonts 로 복사)로 실제 렌더를 한 번 돌린다.
 */
const fontBytes = (file: string): ArrayBuffer => {
  const buffer = readFileSync(fileURLToPath(new URL(`../../node_modules/wanted-sans/fonts/otf/${file}`, import.meta.url)));
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
};

const tableTags = (font: ArrayBuffer): string[] => {
  const view = new DataView(font);
  return Array.from({ length: view.getUint16(4) }, (_, index) =>
    String.fromCharCode(...[0, 1, 2, 3].map((step) => view.getUint8(12 + index * 16 + step)))
  );
};

afterEach(() => {
  vi.restoreAllMocks();
  restoreApiTestEnvironment();
});

describe('disableGsub', () => {
  it('GSUB 표만 끄고 나머지 표와 원본 바이트는 그대로 둔다', () => {
    const original = fontBytes('WantedSans-Regular.otf');
    const before = tableTags(original);
    const patched = disableGsub(original);

    expect(before).toContain('GSUB');
    expect(tableTags(patched)).toEqual(before.map((tag) => (tag === 'GSUB' ? 'XSUB' : tag)));
    expect(tableTags(original)).toEqual(before);
  });

  it('너무 짧은 바이트에도 죽지 않는다', () => {
    expect(disableGsub(new ArrayBuffer(4)).byteLength).toBe(4);
  });
});

describe('🔴 실제 서체로 라틴·한글·숫자가 섞인 카드를 그린다', () => {
  it.each(['WantedSans-Regular.otf', 'WantedSans-Bold.otf'])('%s', async (file) => {
    const image = new ImageResponse(
      <div style={{ display: 'flex', fontFamily: 'Wanted Sans' }}>Hungry Hippo · SCHD 월 배당 3.5% office</div>,
      { width: 300, height: 100, fonts: [{ name: 'Wanted Sans', data: disableGsub(fontBytes(file)), weight: 400, style: 'normal' }] }
    );
    const png = new Uint8Array(await image.arrayBuffer());
    expect(Array.from(png.slice(1, 4), (code) => String.fromCharCode(code)).join('')).toBe('PNG');
  }, 30_000);
});

describe('🔴 렌더가 실패해도 5xx 가 아니라 정적 이미지 302', () => {
  it('폰트 바이트가 깨져 Satori 가 죽으면 302 로 넘긴다(어댑터의 500 으로 새지 않는다)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubFetchRoutes([{ when: (url) => url.pathname.startsWith('/fonts/'), respond: () => new Response(new Uint8Array(64)) }]);

    const response = await handler(apiRequest('/api/og'));

    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe(`${TEST_ORIGIN}/og-hungry-hippo.png`);
  }, 30_000);
});
