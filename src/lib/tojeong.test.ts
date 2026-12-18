import { describe, expect, it } from 'vitest';
import { DAILY_DETAIL } from '../content/dailyDetail';
import { DAILY_DETAIL_B } from '../content/dailyDetailB';
import { GWAE, HA, JUNG, MONTH_LINES, SANG } from '../content/tojeong';
import { MONTH_NOTE, YEAR_KEYWORDS } from '../content/yearFortune';
import { calculateSaju } from './saju';
import { computeTojeong, lunarMonthDays, lunarMonthPillar, tojeongMonths, tojeongReading } from './tojeong';
import { monthsFor, yearFortune } from './yearFortune';
import { iljuOnlyResult } from './saju';

const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
const birth = (year: number, month: number, day: number, calendar: 'solar' | 'lunar' = 'solar') =>
  calculateSaju({ year, month, day, calendar, leap: false, hour: 'unknown', gender: 'none' });

describe('토정비결 괘', () => {
  it('144괘 풀이가 모두 있고 이름이 겹치지 않는다', () => {
    const keys = Object.keys(GWAE);
    expect(keys).toHaveLength(144);
    for (let s = 1; s <= 8; s++) for (let j = 1; j <= 6; j++) for (let h = 1; h <= 3; h++) {
      const g = GWAE[`${s}${j}${h}`];
      expect(g, `${s}${j}${h}`).toBeTruthy();
      expect(sentences(g[1])).toHaveLength(2);
    }
    expect(new Set(keys.map((k) => GWAE[k][0])).size).toBe(144);
  });

  it('월건과 음력 달 날수', () => {
    expect(lunarMonthPillar('정', 1)).toEqual({ stem: '임', branch: '인' }); // 2027 정미년 1월 = 임인월
    expect(lunarMonthPillar('갑', 1)).toEqual({ stem: '병', branch: '인' });
    expect(lunarMonthPillar('정', 11)).toEqual({ stem: '임', branch: '자' });
    expect(lunarMonthDays(2027, 1)).toBe(29);
    expect(lunarMonthDays(2027, 2)).toBe(30);
  });

  it('여러 생년월일에서 항상 올바른 괘가 나오고, 같은 입력이면 같은 괘', () => {
    const seen = new Set<string>();
    for (let y = 1950; y <= 2010; y += 3) for (const [m, d] of [[1, 1], [2, 29], [5, 15], [8, 31], [10, 24], [12, 30]]) {
      if (m === 2 && d === 29 && !(y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0))) continue;
      const t = computeTojeong(birth(y, m, d), 2027);
      expect(GWAE[t.code]).toBeTruthy();
      expect(t.sang).toBeGreaterThanOrEqual(1); expect(t.sang).toBeLessThanOrEqual(8);
      expect(t.jung).toBeGreaterThanOrEqual(1); expect(t.jung).toBeLessThanOrEqual(6);
      expect(t.ha).toBeGreaterThanOrEqual(1); expect(t.ha).toBeLessThanOrEqual(3);
      expect(computeTojeong(birth(y, m, d), 2027).code).toBe(t.code);
      seen.add(t.code);
    }
    expect(seen.size).toBeGreaterThan(40);
  });

  it('음력 30일생도 작은달 해에 계산된다', () => {
    const t = computeTojeong(birth(1990, 2, 30, 'lunar'), 2027);
    expect(GWAE[t.code]).toBeTruthy();
  });

  it('달마다 한 줄: 12달, 좋은 달은 3개, 조심할 달은 2개, 두 모드 문장이 다르다', () => {
    const t = computeTojeong(birth(1992, 10, 24), 2027);
    const a = tojeongMonths(t, 'A'), b = tojeongMonths(t, 'B');
    expect(a).toHaveLength(12);
    expect(a.filter((x) => x.tone === 'good')).toHaveLength(3);
    expect(a.filter((x) => x.tone === 'careful')).toHaveLength(2);
    a.forEach((x, i) => expect(x.line).not.toBe(b[i].line));
    // 같은 성격의 달끼리 문장이 겹치지 않는다
    expect(new Set(a.map((x) => x.line)).size).toBe(12);
    expect(tojeongReading(t, 'A').map((x) => x.text)).not.toEqual(tojeongReading(t, 'B').map((x) => x.text));
  });
});

describe('두 모드 문장이 겹치지 않는다', () => {
  const collect = (m: 'A' | 'B') => [
    ...Object.values(SANG).map((x) => x[m]), ...Object.values(JUNG).map((x) => x[m]), ...Object.values(HA).map((x) => x[m]),
    ...Object.values(MONTH_LINES).flatMap((x) => x[m]),
    ...Object.values(MONTH_NOTE[m]),
    ...Object.values(m === 'A' ? DAILY_DETAIL : DAILY_DETAIL_B).flatMap((by) => Object.values(by).flatMap((d) => [d.flow, d.scene, d.caution, d.tip])),
  ].flatMap(sentences);

  it('토정비결·분야별 운세·월 안내', () => {
    const a = new Set(collect('A'));
    expect(collect('B').filter((s) => a.has(s))).toEqual([]);
  });

  it('올해 키워드', () => {
    for (const k of Object.values(YEAR_KEYWORDS)) {
      expect(k.A).toHaveLength(3);
      expect(k.A.filter((w) => k.B.includes(w))).toEqual([]);
    }
  });

  it('응원 분야별 운세도 십신 10 × 분야 5 × 네 칸', () => {
    expect(Object.keys(DAILY_DETAIL_B)).toHaveLength(10);
    for (const by of Object.values(DAILY_DETAIL_B)) for (const k of ['love', 'wealth', 'work', 'study', 'health'] as const) {
      expect(sentences(by[k].flow)).toHaveLength(1);
      expect(sentences(by[k].scene).length).toBeGreaterThanOrEqual(2);
      expect(by[k].caution.length).toBeGreaterThan(10);
      expect(by[k].tip.length).toBeGreaterThan(10);
    }
  });

  it('금지어 없음', () => {
    expect(JSON.stringify([GWAE, SANG, JUNG, HA, MONTH_LINES, DAILY_DETAIL_B, YEAR_KEYWORDS, MONTH_NOTE])).not.toMatch(/팩폭|참고용|파멸|저주/);
  });
});

describe('총운 좋은 달·조심할 달', () => {
  it('자 일지: 좋은 달 = 진·신·축월, 조심할 달 = 묘·오·미월', () => {
    expect(monthsFor('자')).toEqual({ goodMonths: [4, 8, 1], carefulMonths: [3, 6, 7] });
  });
  it('총운에 키워드 3개와 달 안내가 붙는다', () => {
    const y = yearFortune(iljuOnlyResult('계유'), 'B', new Date(2026, 11, 19));
    expect(y.keywords).toHaveLength(3);
    expect(y.goodMonths.length + y.carefulMonths.length).toBeGreaterThan(0);
  });
});
