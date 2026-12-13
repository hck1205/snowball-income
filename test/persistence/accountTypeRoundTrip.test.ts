// @vitest-environment node — DOM 을 쓰지 않는 순수 테스트 (기준: vitest.config.ts)
import { describe, expect, it } from 'vitest';
import type { PersistedScenarioState } from '@/jotai/snowball/types';
import type { PortfolioPersistedState, TickerProfile } from '@/shared/types/snowball';
import { decodeSharedScenario, encodeSharedScenario } from '@/pages/Main/hooks/persistence/shareLink';
import { normalizePersistedAppState, sanitizeTickerProfile } from '@/jotai/snowball/persistence';
import { EMPTY_INVESTMENT_SETTINGS } from '@/jotai';

/**
 * **계좌 유형(ISA) 왕복 검증** (2026-12-13 결함 수정).
 *
 * 🔴 `sanitizeTickerProfile` 이 반환에서 `accountType` 을 빠뜨려, IndexedDB 복원·공유 링크 디코드 끝에서
 *    ISA 가 일반 계좌로 돌아갔다. ① ISA 가 저장·공유 왕복에서 살아남는지 ② 옛 데이터(키 없음)가 그대로 열리는지
 *    ③ 저장값은 종목으로 거르지 않는지(`isIsaSelectableFor` 는 "새로 고를 때"의 화면 규칙) 를 잠근다.
 */
const profile = (id: string, ticker: string, accountType?: 'taxable' | 'isa'): TickerProfile => ({
  id,
  ticker,
  name: '',
  initialPrice: 10000,
  dividendYield: 3,
  dividendGrowth: 5,
  expectedTotalReturn: 8,
  frequency: 'monthly',
  ...(accountType ? { accountType } : {})
});

const portfolio = (profiles: TickerProfile[]): PortfolioPersistedState => ({
  tickerProfiles: profiles,
  includedTickerIds: profiles.map((item) => item.id),
  weightByTickerId: Object.fromEntries(profiles.map((item) => [item.id, 100 / profiles.length])),
  fixedByTickerId: Object.fromEntries(profiles.map((item) => [item.id, false])),
  selectedTickerId: profiles[0]?.id ?? null
});

const scenario = (portfolioState: PortfolioPersistedState): PersistedScenarioState => ({
  id: 'tab-1',
  name: '테스트 탭',
  portfolio: portfolioState,
  investmentSettings: { ...EMPTY_INVESTMENT_SETTINGS }
});

const restored = (portfolioState: PortfolioPersistedState) =>
  normalizePersistedAppState({ scenarios: [scenario(portfolioState)], activeScenarioId: 'tab-1' })?.scenarios[0].portfolio;

describe('계좌 유형(ISA) 왕복', () => {
  it('sanitizeTickerProfile 이 ISA 를 보존하고, 일반 계좌는 키를 생략한다', () => {
    expect(sanitizeTickerProfile(profile('a', '458730.KS', 'isa'))?.accountType).toBe('isa');
    expect(sanitizeTickerProfile(profile('a', '458730.KS', 'taxable'))).not.toHaveProperty('accountType');
    expect(sanitizeTickerProfile({ ...profile('a', '458730.KS'), accountType: 'pension' })).not.toHaveProperty('accountType');
  });

  it('저장본 복원(normalizePersistedAppState) 뒤에도 ISA 가 남는다', () => {
    const result = restored(portfolio([profile('a', '458730.KS', 'isa'), profile('b', 'SCHD')]));
    expect(result?.tickerProfiles.find((item) => item.id === 'a')?.accountType).toBe('isa');
    expect(result?.tickerProfiles.find((item) => item.id === 'b')).not.toHaveProperty('accountType');
  });

  it('공유 링크 인코드 → 디코드 뒤에도 ISA 가 남는다', () => {
    const decoded = decodeSharedScenario(encodeSharedScenario(scenario(portfolio([profile('a', '458730.KS', 'isa'), profile('b', 'SCHD')]))));
    expect(decoded).not.toBeNull();
    const [first, second] = decoded?.portfolio.tickerProfiles ?? [];
    expect(first?.ticker).toBe('458730.KS');
    expect(first?.accountType).toBe('isa');
    expect(second?.accountType ?? 'taxable').toBe('taxable');
  });

  it('옛 저장본(accountType 키 없음)은 그대로 열린다', () => {
    const result = restored(portfolio([profile('a', '458730.KS')]));
    expect(result?.tickerProfiles).toHaveLength(1);
    expect(result?.tickerProfiles[0]).not.toHaveProperty('accountType');
  });

  it('저장된 ISA 는 종목으로 거르지 않는다 — 옛 데이터·남의 링크가 열려야 한다', () => {
    expect(sanitizeTickerProfile(profile('a', 'SCHD', 'isa'))?.accountType).toBe('isa');
  });
});
