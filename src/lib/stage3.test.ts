import { beforeAll, describe, expect, it } from 'vitest';
import { searchDreams, DREAM_CATEGORIES, DREAM_SYMBOLS } from './dream';
import { computeGunghap, gunghapLine } from './gunghap';
import { luckyNumbers, weekKeyOf } from './lotto';
import { loadSajuData, matchReading } from './match';
import { calculateSaju, iljuOnlyResult, type BirthInput } from './saju';
import { cautionIndicator, scoresForModeA, scoresForModeB } from './score';
import { SIGNS, matchKind, signOf, todayZodiacLine } from './zodiac';
import { SIXTY } from './constants';

const TODAY = new Date(2026, 11, 11);
const birth = (y: number, m: number, d: number): BirthInput => ({ year: y, month: m, day: d, calendar: 'solar', leap: false, hour: 'unknown', gender: 'none' });
beforeAll(async () => { await loadSajuData(); });

describe('v2.1 데이터', () => {
  it('60일주 모두 새 필드가 있다', () => {
    for (const c of SIXTY) {
      const ex = matchReading(iljuOnlyResult(c)).extra!;
      expect(ex.questionCard).toBeTruthy();
      expect(ex.luckyItem.item && ex.goodAction.action).toBeTruthy();
      expect(ex.strengthTendency).toMatch(/경향/);
    }
  });
});

describe('모드별 점수', () => {
  const r = calculateSaju({ ...birth(1990, 5, 17), hour: 'o', gender: 'male' }, TODAY);
  it('종합은 같고 나머지 지표는 다르다', () => {
    const a = scoresForModeA(r)!, b = scoresForModeB(r)!;
    expect(a[0].value).toBe(b[0].value);
    expect(a.map((s) => s.key)).toEqual(['total', 'wealth', 'love', 'career']);
    expect(b.map((s) => s.key)).toEqual(['total', 'strength', 'potential', 'resilience']);
    for (const s of [...a, ...b]) expect(s.value).toBeGreaterThanOrEqual(60), expect(s.value).toBeLessThanOrEqual(99);
    expect(scoresForModeB(r)).toEqual(b);
  });
  it('주의 지표 한 줄', () => {
    expect(cautionIndicator(r, scoresForModeA(r)!)).toMatch(/—/);
  });
});

describe('별자리', () => {
  it('12개, 경계일', () => {
    expect(SIGNS).toHaveLength(12);
    expect(signOf(3, 21).name).toBe('양자리');
    expect(signOf(3, 20).name).toBe('물고기자리');
    expect(signOf(1, 5).name).toBe('염소자리');
    expect(signOf(12, 22).name).toBe('염소자리');
    expect(signOf(12, 21).name).toBe('사수자리');
    expect(signOf(8, 23).name).toBe('처녀자리');
  });
  it('오늘의 한 줄은 날짜별로 결정적', () => {
    expect(todayZodiacLine(SIGNS[0], '2026-12-11')).toBe(todayZodiacLine(SIGNS[0], '2026-12-11'));
  });
  it('원소 궁합', () => {
    expect(matchKind('불', '공기')).toBe('good');
    expect(matchKind('흙', '물')).toBe('good');
    expect(matchKind('불', '물')).toBe('tension');
    expect(matchKind('불', '불')).toBe('same');
  });
});

describe('꿈해몽', () => {
  it('키워드·별칭·포함 검색', () => {
    expect(DREAM_SYMBOLS.length).toBe(120);
    expect(DREAM_CATEGORIES).toHaveLength(8);
    expect(searchDreams('뱀')[0].keyword).toBe('뱀');
    expect(searchDreams('구렁이')[0].keyword).toBe('뱀');
    expect(searchDreams('돼지꿈')[0].keyword).toBe('돼지');
    expect(searchDreams('', '음식').every((s) => s.category === '음식')).toBe(true);
    expect(searchDreams('우주선')).toEqual([]);
  });
});

describe('궁합', () => {
  const a = calculateSaju(birth(1992, 10, 24), TODAY), b = calculateSaju(birth(1994, 3, 8), TODAY);
  it('결정적·순서 무관 점수, 60~99', () => {
    const g1 = computeGunghap(a, b), g2 = computeGunghap(b, a);
    expect(g1.score).toBe(g2.score);
    expect(g1.score).toBeGreaterThanOrEqual(60);
    expect(g1.score).toBeLessThanOrEqual(99);
    expect(gunghapLine(g1, 'A')).not.toBe(gunghapLine(g1, 'B'));
  });
  it('천간합 판정', () => {
    const gap = iljuOnlyResult('갑자'), gi = iljuOnlyResult('기축');
    expect(computeGunghap(gap, gi).bond).toBe('천간합');
  });
});

describe('행운 번호', () => {
  const r = calculateSaju(birth(1992, 10, 24), TODAY);
  it('같은 주 같은 번호, 다른 주 다른 번호', () => {
    const mon = luckyNumbers(r, new Date(2026, 11, 7)), sun = luckyNumbers(r, new Date(2026, 11, 13));
    expect(mon.numbers).toEqual(sun.numbers);
    expect(mon.numbers).toHaveLength(6);
    expect(new Set(mon.numbers).size).toBe(6);
    expect(mon.numbers.every((n) => n >= 1 && n <= 45)).toBe(true);
    expect(luckyNumbers(r, new Date(2026, 11, 14)).numbers).not.toEqual(mon.numbers);
  });
  it('주 시작은 월요일', () => {
    expect(weekKeyOf(new Date(2026, 11, 13))).toBe('2026-12-07');
    expect(weekKeyOf(new Date(2026, 11, 14))).toBe('2026-12-14');
  });
});

describe('데이터 말투 (십신·대운·오행)', () => {
  it('"~입니다/합니다" 없이, 뜻을 담은 문장이 남아 있다', async () => {
    const { sajuData, tenGodBody } = await import('./match');
    const d = sajuData();
    const texts = [
      ...Object.values(d.tenGods).flatMap((t) => [t.modeA, t.modeB]),
      ...Object.values(d.daeun),
      ...Object.values(d.fiveElements).flatMap((e) => Object.values(e)),
    ];
    expect(texts.length).toBe(20 + 5 + 20);
    for (const t of texts) {
      expect(t, t).not.toMatch(/니다/);
      expect(t, t).not.toMatch(/또한|더불어/);
    }
    // 머리말("정인이 강한 편이에요.")은 떼고 본문만
    expect(tenGodBody('정인', 'A')).not.toMatch(/^정인/);
    expect(tenGodBody('정인', 'A')).toMatch(/배우는 힘/);
  });
});

describe('점수 카드 줄바꿈', () => {
  const ctx = { measureText: (s: string) => ({ width: s.length * 10 }) } as unknown as CanvasRenderingContext2D;
  it('최대 너비·줄 수를 지키고 넘치면 말줄임', async () => {
    const { wrapText } = await import('./scorecard');
    const lines = wrapText(ctx, '큰 나무는 혼자 자라지 않는다. 뿌리부터 챙겨라.', 100, 3);
    expect(lines.every((l) => l.length * 10 <= 100)).toBe(true);
    expect(lines.join(' ').replace(/\s/g, '')).toBe('큰나무는혼자자라지않는다.뿌리부터챙겨라.');
    const cut = wrapText(ctx, '가'.repeat(80), 100, 2);
    expect(cut).toHaveLength(2);
    expect(cut[1].endsWith('…')).toBe(true);
  });
});
