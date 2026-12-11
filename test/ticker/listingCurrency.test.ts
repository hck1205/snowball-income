import { describe, expect, it } from 'vitest';
import { formatListingDividendAmount, formatListingPrice } from '@/shared/lib/tickerPrice';
import { resolveTickerEngineFacts } from '@/shared/constants/tickers';
import { TICKER_DIVIDEND_EVENTS_COPY } from '@/shared/lib/tickerPayDates';

/**
 * 상장지 통화 표시(2026-12-11, 국내 상장 종목 소개 페이지 신설) — 프리셋 `initialPrice` 는 국내 상장이 원, 미국 상장이 달러다.
 * 잠그는 것: 국내 상장 종목이 `$15175.00` 처럼 달러로 보이지 않는다.
 */
describe('formatListingPrice / formatListingDividendAmount', () => {
  it('국내 상장은 원, 미국 상장은 달러', () => {
    expect(formatListingPrice('458730.KS', 15175)).toBe('15,175원');
    expect(formatListingPrice('SCHD', 31.6)).toBe('$31.60');
    expect(formatListingDividendAmount('483290.KS', 102)).toBe('102원');
    expect(formatListingDividendAmount('SCHD', 0.2649)).toBe('$0.2649');
    expect(formatListingDividendAmount('SCHD', 0.27)).toBe('$0.27');
  });

  it('티커 페이지 토큰 {{initialPrice}} 도 원으로 치환된다', () => {
    expect(resolveTickerEngineFacts('458730.KS').initialPriceDisplay).toMatch(/^[\d,]+원$/);
    expect(resolveTickerEngineFacts('SCHD').initialPriceDisplay).toMatch(/^\$\d+\.\d{2}$/);
  });

  it('배당 내역 고지는 국내 상장이면 한국 날짜·한국거래소 기록이라고 말한다', () => {
    expect(TICKER_DIVIDEND_EVENTS_COPY.note(null, '458730.KS')).toContain('한국 날짜');
    expect(TICKER_DIVIDEND_EVENTS_COPY.note(null, 'SCHD')).toContain('미국 날짜');
  });
});
