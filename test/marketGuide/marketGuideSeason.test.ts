import { describe, expect, it } from 'vitest';
import { featuredHolidayGuideYear } from '@/shared/constants/routes';
import { buildFomcGuidePage, buildHolidaySummary } from '@/shared/lib/marketGuide';
import { renderFomcGuideShellBody, renderHolidayGuideShellBody } from '@/tools/seo/marketGuideShell';

/**
 * 안내 지면이 **해가 바뀌는 때**에도 맞는 말을 하는가(2026-12-11). 잠그는 것:
 * - FOMC 지면은 남은 회의가 있는 해만 보이고, 제목의 해도 그것을 따른다(12월에 "2026" 지난 일정만 남던 결함).
 * - 2027 FOMC 는 연준 공시 그대로 8회 · 경제전망 4회 · 서머타임 반영 한국시각.
 * - 메뉴의 휴장일 링크는 12월에 다음 해 지면을 가리킨다.
 * - 휴장일 지면의 일수 · 연휴 · 서머타임별 정규장 한국시각이 계산값 그대로 화면과 크롤러 본문에 실린다.
 */
describe('FOMC 지면 — 남은 회의가 있는 해', () => {
  it('2026년 마지막 회의가 지난 12월에는 2027 지면이다', () => {
    const page = buildFomcGuidePage(new Date(2026, 11, 11));
    expect(page.years).toEqual([2027]);
    expect(page.rows).toHaveLength(8);
    expect(page.rows.every((row) => !row.past)).toBe(true);
    expect(page.unannouncedYear).toBe(2028);
  });

  it('여름에는 남은 2026 회의와 공시된 2027 회의를 함께 다룬다', () => {
    const page = buildFomcGuidePage(new Date(2026, 5, 1));
    expect(page.years).toEqual([2026, 2027]);
    expect(page.rows).toHaveLength(16);
  });

  it('2027 회의는 연준 공시 그대로 — 결정일 · 경제전망 · 서머타임 한국시각', () => {
    const rows = buildFomcGuidePage(new Date(2026, 11, 11)).rows;
    expect(rows.map((row) => row.decisionDate)).toEqual([
      '2027-01-27',
      '2027-03-17',
      '2027-04-28',
      '2027-06-09',
      '2027-07-28',
      '2027-09-15',
      '2027-10-27',
      '2027-11-17'
    ]);
    expect(rows.filter((row) => row.withProjections).map((row) => row.decisionDate.slice(5, 7))).toEqual(['03', '06', '09', '11']);
    /* 1월은 표준시(14:00 EST = 다음 날 04:00), 3/17 은 서머타임 시작(3/14) 뒤라 한 시간 이르다. */
    expect(rows[0]!.kstLabel).toBe('다음 날 04:00');
    expect(rows[1]!.kstLabel).toBe('다음 날 03:00');
  });

  it('크롤러 본문 — 2027 표와 "2028 미공시" 안내, 옛 "2027 미공시" 문장은 없다', () => {
    const html = renderFomcGuideShellBody(new Date(2026, 11, 11));
    expect(html).toContain('2027년 FOMC 회의 일정');
    expect(html).toContain('2028년 일정은 연준이 아직 공시하지 않았습니다');
    expect(html).not.toContain('2027년 일정은 연준이 아직');
    expect(html).not.toContain('2026-12-09');
  });
});

describe('메뉴가 가리키는 휴장일 지면의 해', () => {
  it('평소엔 올해, 12월엔 다음 해', () => {
    expect(featuredHolidayGuideYear(new Date(2026, 10, 30))).toBe(2026);
    expect(featuredHolidayGuideYear(new Date(2026, 11, 1))).toBe(2027);
    expect(featuredHolidayGuideYear(new Date(2027, 0, 1))).toBe(2027);
  });

  it('다음 해 지면이 없으면 올해, 올해도 없으면 첫 해', () => {
    expect(featuredHolidayGuideYear(new Date(2028, 11, 15))).toBe(2028);
    expect(featuredHolidayGuideYear(new Date(2031, 3, 1))).toBe(2026);
  });
});

describe('휴장일 지면 요약 — 2027', () => {
  const summary = buildHolidaySummary(2027);

  it('평일 휴장 10일 · 조기 폐장 1일', () => {
    expect(summary.holidayCount).toBe(10);
    expect(summary.earlyCloseCount).toBe(1);
  });

  it('주말과 이어지는 연휴 — 월요일 휴장은 토~월, 금요일 휴장은 금~일, 목요일(추수감사절)은 아니다', () => {
    expect(summary.longWeekends).toHaveLength(9);
    expect(summary.longWeekends.find((row) => row.date === '2027-01-18')?.rangeLabel).toBe('1월 16일 (토) ~ 1월 18일 (월)');
    expect(summary.longWeekends.find((row) => row.date === '2027-03-26')?.rangeLabel).toBe('3월 26일 (금) ~ 3월 28일 (일)');
    expect(summary.longWeekends.some((row) => row.date === '2027-11-25')).toBe(false);
  });

  it('서머타임 3/14 시작 · 11/7 종료 — 정규장 한국시각이 한 시간씩 바뀐다', () => {
    expect(summary.sessionChanges).toEqual([
      { date: '2027-03-14', dateLabel: '3월 14일 (일)', kind: 'dstStart', sessionKst: '22:30 ~ 다음 날 05:00' },
      { date: '2027-11-07', dateLabel: '11월 7일 (일)', kind: 'dstEnd', sessionKst: '23:30 ~ 다음 날 06:00' }
    ]);
  });

  it('크롤러 본문에 요약 · 연휴 · 정규장 시간이 실린다', () => {
    const html = renderHolidayGuideShellBody(2027);
    expect(html).toContain('2027년 미국 증시는 평일 10일 쉬고, 1일은 일찍 닫습니다.');
    expect(html).toContain('2027년 주말과 이어지는 연휴');
    expect(html).toContain('1월 16일 (토) ~ 1월 18일 (월)');
    expect(html).toContain('2027년 한국시간 정규장 시간');
    expect(html).toContain('22:30 ~ 다음 날 05:00');
  });
});
