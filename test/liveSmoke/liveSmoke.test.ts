// @vitest-environment node — DOM 을 쓰지 않는 순수 테스트 (기준: vitest.config.ts)
import { describe, expect, it } from 'vitest';
import {
  appShell,
  etfHoldingsShape,
  formatReport,
  fxShape,
  htmlPage,
  jsonContract,
  marketIndicesShape,
  marketPulseShape,
  sitemapLocs,
  xmlFeed,
  type HttpResult
} from '@/scripts/liveSmoke';

/**
 * 운영 상시 점검의 **판정** — 고장 난 응답을 고장으로, 멀쩡한 응답을 멀쩡하게 보는가.
 * 픽스처는 2026-12-14 운영에서 실제로 본 모양이다(특히 시장 온도 자리에 지수 응답이 오던 고장).
 */
const ok = (text: string, contentType = 'application/json'): HttpResult => ({ status: 200, contentType, text });
const html = (body: string): HttpResult => ok(`<html><head><title>배당 계산기 | Hungry Hippo</title></head><body>${body}</body></html>`, 'text/html; charset=utf-8');

describe('데이터 API 계약', () => {
  it('🔴 시장 온도 자리에 지수 응답이 오면 고장이다 (rewrite 가 요청 키를 덮어썼던 실제 고장)', () => {
    const indicesBody = JSON.stringify({ asOf: 'x', indices: [{ symbol: '^GSPC', price: 7066 }] });
    expect(jsonContract(marketPulseShape)(ok(indicesBody))[0]).toContain('indicators');
  });

  it('시장 온도 지표가 절반 넘게 비면 고장이다 (FRED 대기 시간이 짧아 다섯이 비던 실제 고장)', () => {
    const indicator = (value: number | null) => ({ observation: value === null ? null : { value, asOf: '2026-12-11' } });
    const body = JSON.stringify({ indicators: [indicator(23), indicator(0.9), indicator(24), indicator(null), indicator(null), indicator(null), indicator(null), indicator(null)] });
    expect(jsonContract(marketPulseShape)(ok(body))).toEqual(['값 있는 지표 3/8']);
    const healthy = JSON.stringify({ indicators: [indicator(23), indicator(0.9), indicator(null)] });
    expect(jsonContract(marketPulseShape)(ok(healthy))).toEqual([]);
  });

  it('함수가 빠져 SPA 셸 HTML 이 200 으로 와도 고장이다', () => {
    expect(jsonContract(fxShape)(ok('<!doctype html><div id="root"></div>', 'text/html'))[0]).toContain('JSON 이 아니다');
  });

  it('환율은 범위까지 본다', () => {
    expect(jsonContract(fxShape)(ok(JSON.stringify({ rate: 1324.14 })))).toEqual([]);
    expect(jsonContract(fxShape)(ok(JSON.stringify({ rate: 0 })))).toHaveLength(1);
  });

  it('지수는 가격이 절반 이상 있어야 한다', () => {
    const body = (prices: (number | null)[]) => JSON.stringify({ indices: prices.map((price) => ({ price })) });
    expect(jsonContract(marketIndicesShape)(ok(body([1, 2, 3, 4, 5, null])))).toEqual([]);
    expect(jsonContract(marketIndicesShape)(ok(body([1, null, null, null])))).toHaveLength(1);
  });

  it('상태코드가 200 이 아니면 그것부터 말한다', () => {
    expect(jsonContract(fxShape)({ status: 500, contentType: '', text: '' })).toEqual(['HTTP 500 (기대 200)']);
  });

  it('ETF 보유종목 파일은 holdings 가 있어야 한다', () => {
    expect(etfHoldingsShape({ holdings: [{}] })).toEqual([]);
    expect(etfHoldingsShape({ holdings: [] })).toHaveLength(1);
  });
});

describe('HTML 지면', () => {
  it('정상 지면은 통과한다', () => {
    expect(htmlPage(html('<h1>SCHD</h1><p>월 배당 389,236원</p>'))).toEqual([]);
  });

  it('치환 안 된 토큰·NaN 이 글자로 나오면 고장이다', () => {
    expect(htmlPage(html('<p>배당률 {{dividendYield}}</p>'))[0]).toContain('{{dividendYield}}');
    expect(htmlPage(html('<p>NaN원</p>'))).toHaveLength(1);
    expect(htmlPage(html('<span>undefined</span>'))).toHaveLength(1);
  });

  it('제목이 없거나 HTML 이 아니면 고장이다', () => {
    expect(htmlPage(ok('<html><body>x</body></html>', 'text/html'))).toContain('<title> 이 없다');
    expect(htmlPage(ok('{}', 'application/json')).some((problem) => problem.includes('HTML 이 아니다'))).toBe(true);
  });

  it('앱 전용 화면은 앱 셸이 떠야 한다', () => {
    expect(appShell(html('<div id="root"></div>'))).toEqual([]);
    expect(appShell(html('<p>점검 중</p>'))).toHaveLength(1);
  });
});

describe('피드·사이트맵', () => {
  it('사이트맵 URL 을 뽑는다', () => {
    expect(sitemapLocs('<urlset><url><loc>https://a.test/x</loc></url><url><loc> https://a.test/y </loc></url></urlset>')).toEqual([
      'https://a.test/x',
      'https://a.test/y'
    ]);
  });

  it('항목 수가 모자라면 고장이다', () => {
    expect(xmlFeed('item', 1)(ok('<rss></rss>', 'application/xml'))).toHaveLength(1);
    expect(xmlFeed('item', 1)(ok('<rss><item></item></rss>', 'application/xml'))).toEqual([]);
  });
});

describe('보고', () => {
  it('실패 수를 세고 실패만 자세히 적는다', () => {
    const check = (name: string) => ({ group: 'G', name, path: `/${name}`, judge: () => [] });
    const { text, failed } = formatReport([
      { check: check('a'), problems: [] },
      { check: check('b'), problems: ['HTTP 500 (기대 200)'] }
    ]);
    expect(failed).toBe(1);
    expect(text).toContain('✗ b (/b) — HTTP 500');
    expect(text).not.toContain('✗ a');
  });
});
