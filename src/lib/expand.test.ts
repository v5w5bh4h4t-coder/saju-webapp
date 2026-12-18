import { describe, expect, it } from 'vitest';
import { DAILY_DETAIL } from '../content/dailyDetail';
import { TTI_PAIR_TEXT, TTI_RELATION_LINE } from '../content/ttiGunghap';
import { BRANCH_YEAR, ELEMENT_YEAR, STEM_TRAIT, YEAR_BY_TENGOD, sentenceCount } from '../content/yearFortune';
import { STEM_MORE, YEAR_MORE } from '../content/yearFortuneMore';
import { YEAR_FIELDS } from '../content/yearFields';
import { SAMJAE_HELPED, SAMJAE_TEXT } from '../content/samjae';
import { samjaeAnimals, samjaeYears, stageOf, computeSamjae } from './samjae';
import { BRANCHES, STEMS, SIXTY } from './constants';
import { calculateSaju, iljuOnlyResult } from './saju';
import { ttiGunghap, ttiMatches } from './ttiGunghap';
import { fortuneYear, yearFortune, yearPillar } from './yearFortune';

const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);

describe('올해 총운', () => {
  it('12월에는 다음 해, 그 외에는 올해를 본다', () => {
    expect(fortuneYear(new Date(2026, 11, 18))).toBe(2027);
    expect(fortuneYear(new Date(2027, 0, 2))).toBe(2027);
    expect(fortuneYear(new Date(2027, 10, 30))).toBe(2027);
    expect(yearPillar(2027)).toEqual({ stem: '정', branch: '미' });
    expect(yearPillar(2026)).toEqual({ stem: '병', branch: '오' });
  });

  it('60일주 × 두 모드: 요약은 4~6문장, 나머지 네 항목은 8~12문장', () => {
    const now = new Date(2026, 11, 18);
    for (const ilju of SIXTY) {
      for (const mode of ['A', 'B'] as const) {
        const y = yearFortune(iljuOnlyResult(ilju), mode, now);
        expect(y.headline.length).toBeGreaterThan(5);
        for (const k of ['summary', 'flow', 'strength', 'caution', 'advice'] as const) {
          const n = sentenceCount(y[k]);
          const [lo, hi] = k === 'summary' ? [4, 6] : [8, 12];
          expect(n, `${ilju} ${mode} ${k}`).toBeGreaterThanOrEqual(lo);
          expect(n, `${ilju} ${mode} ${k}`).toBeLessThanOrEqual(hi);
        }
      }
    }
  });

  it('생년월일이 있으면 오행 문장이 붙어도 12문장을 넘지 않는다', () => {
    const r = calculateSaju({ year: 1992, month: 10, day: 24, calendar: 'solar', leap: false, hour: 'unknown', gender: 'none' });
    for (const mode of ['A', 'B'] as const) {
      const y = yearFortune(r, mode, new Date(2026, 11, 18));
      for (const k of ['summary', 'flow', 'strength', 'caution', 'advice'] as const) expect(sentenceCount(y[k])).toBeLessThanOrEqual(12);
    }
  });

  it('직설과 응원은 같은 문장을 돌려 쓰지 않는다', () => {
    const all = (m: 'A' | 'B') => [
      ...Object.values(YEAR_BY_TENGOD).flatMap((x) => Object.values(x[m])),
      ...Object.values(STEM_TRAIT).flatMap((x) => Object.values(x[m])),
      ...Object.values(ELEMENT_YEAR).flatMap((x) => Object.values(x[m])),
      ...Object.values(BRANCH_YEAR).map((x) => x![m]),
      ...Object.values(YEAR_MORE).flatMap((x) => Object.values(x[m])),
      ...Object.values(STEM_MORE).flatMap((x) => Object.values(x[m])),
      ...Object.values(YEAR_FIELDS).flatMap((x) => Object.values(x[m]).flatMap((f) => Object.values(f))),
      ...Object.values(SAMJAE_TEXT).flatMap((x) => [x[m].title, x[m].body, ...x[m].tips]),
    ].flatMap(sentences);
    const a = new Set(all('A'));
    const overlap = all('B').filter((s) => a.has(s));
    expect(overlap).toEqual([]);
  });

  it('금지어가 없다', () => {
    const text = JSON.stringify([YEAR_BY_TENGOD, STEM_TRAIT, ELEMENT_YEAR, BRANCH_YEAR, DAILY_DETAIL, TTI_PAIR_TEXT, TTI_RELATION_LINE, YEAR_MORE, STEM_MORE, YEAR_FIELDS, SAMJAE_TEXT, SAMJAE_HELPED]);
    expect(text).not.toMatch(/팩폭|참고용|파멸|저주|망한다/);
  });
});

describe('올해 분야별 운세', () => {
  it('십신 10개 × 두 모드 × 분야 5개, 각 10문장 안팎(흐름 2·장면 3~5·조심 2·팁 2)', () => {
    expect(Object.keys(YEAR_FIELDS)).toHaveLength(10);
    for (const [g, by] of Object.entries(YEAR_FIELDS)) for (const m of ['A', 'B'] as const) {
      for (const k of ['love', 'wealth', 'work', 'study', 'health'] as const) {
        const f = by[m][k];
        const tag = `${g} ${m} ${k}`;
        expect(sentences(f.flow).length, tag).toBe(2);
        expect(sentences(f.scene).length, tag).toBeGreaterThanOrEqual(3);
        expect(sentences(f.scene).length, tag).toBeLessThanOrEqual(5);
        expect(sentences(f.caution).length, tag).toBe(2);
        expect(sentences(f.tip).length, tag).toBe(2);
      }
    }
  });

  it('장면에는 계절이나 상·하반기 같은 시점이 들어간다', () => {
    for (const by of Object.values(YEAR_FIELDS)) for (const m of ['A', 'B'] as const) for (const f of Object.values(by[m])) {
      expect(f.scene).toMatch(/봄|여름|가을|겨울|상반기|하반기|연말/);
    }
  });

  it('같은 모드 안에서 같은 문장을 두 번 쓰지 않는다', () => {
    for (const m of ['A', 'B'] as const) {
      const all = Object.values(YEAR_FIELDS).flatMap((x) => Object.values(x[m]).flatMap((f) => Object.values(f))).flatMap(sentences);
      const dup = all.filter((x, i) => all.indexOf(x) !== i);
      expect(dup, m).toEqual([]);
    }
  });

  it('총운 결과에 분야 다섯 개가 붙는다', () => {
    const y = yearFortune(iljuOnlyResult('갑자'), 'B', new Date(2026, 11, 18));
    expect(Object.keys(y.fields)).toEqual(['love', 'wealth', 'work', 'study', 'health']);
  });
});

describe('삼재', () => {
  it('2025~2027은 돼지·토끼·양띠 들·눌·날삼재, 2028은 호랑이·말·개띠 들삼재', () => {
    expect(stageOf('미', 2025)).toBe('들삼재');
    expect(stageOf('해', 2026)).toBe('눌삼재');
    expect(stageOf('묘', 2027)).toBe('날삼재');
    expect(stageOf('인', 2027)).toBeNull();
    expect(stageOf('오', 2028)).toBe('들삼재');
    expect(samjaeAnimals(2027)).toEqual({ stage: '날삼재', members: ['해', '묘', '미'] });
    expect(samjaeAnimals(2030)).toEqual({ stage: '날삼재', members: ['인', '오', '술'] });
    expect(samjaeYears('미', 2027)).toEqual([2025, 2026, 2027]);
    expect(samjaeYears('자', 2027)).toEqual([2034, 2035, 2036]);
  });

  it('모든 띠는 12년 중 정확히 3년이 삼재다', () => {
    for (const b of BRANCHES) {
      const n = Array.from({ length: 12 }, (_, i) => stageOf(b, 2020 + i)).filter(Boolean).length;
      expect(n, b).toBe(3);
    }
  });

  it('입춘 전 출생은 앞 해 띠로 본다', () => {
    const jan = calculateSaju({ year: 1992, month: 1, day: 20, calendar: 'solar', leap: false, hour: 'unknown', gender: 'none' });
    expect(computeSamjae(jan, 2027).birthBranch).toBe('미');
    expect(computeSamjae(jan, 2027).stage).toBe('날삼재');
    const mar = calculateSaju({ year: 1992, month: 3, day: 5, calendar: 'solar', leap: false, hour: 'unknown', gender: 'none' });
    expect(computeSamjae(mar, 2027).ttiName).toBe('원숭이띠');
    expect(computeSamjae(mar, 2027).stage).toBeNull();
  });
});

describe('분야별 운세 자세히', () => {
  it('십신 10개 × 분야 5개 × 네 칸이 모두 채워져 있다', () => {
    expect(Object.keys(DAILY_DETAIL)).toHaveLength(10);
    for (const by of Object.values(DAILY_DETAIL)) {
      for (const k of ['love', 'wealth', 'work', 'study', 'health'] as const) {
        const d = by[k];
        expect(sentences(d.flow)).toHaveLength(1);
        expect(sentences(d.scene).length).toBeGreaterThanOrEqual(2);
        expect(d.caution.length).toBeGreaterThan(10);
        expect(d.tip.length).toBeGreaterThan(10);
      }
    }
  });
});

describe('띠별 궁합', () => {
  it('78개 조합 설명이 모두 있고 순서와 무관하게 같은 결과', () => {
    expect(Object.keys(TTI_PAIR_TEXT)).toHaveLength(78);
    for (const a of BRANCHES) for (const b of BRANCHES) {
      const x = ttiGunghap(a, b, 'A');
      const y = ttiGunghap(b, a, 'A');
      expect(x.text, `${a}${b}`).toBeTruthy();
      expect(x.score).toBe(y.score);
      expect(x.text).toBe(y.text);
      expect(x.score).toBeGreaterThanOrEqual(60);
      expect(x.score).toBeLessThanOrEqual(99);
      expect(ttiGunghap(a, b, 'B').line).not.toBe(x.line);
    }
  });

  it('육합은 충보다 점수가 높다', () => {
    expect(ttiGunghap('자', '축', 'A').score).toBeGreaterThan(ttiGunghap('자', '오', 'A').score);
    expect(ttiGunghap('자', '축', 'A').primary).toBe('육합');
    expect(ttiGunghap('자', '오', 'A').primary).toBe('충');
  });

  it('잘 맞는 띠 = 육합·삼합, 조심할 띠 = 충·원진', () => {
    expect(ttiMatches('자')).toEqual({ good: ['축', '진', '신'], careful: ['오', '미'] });
    expect(ttiMatches('인')).toEqual({ good: ['오', '술', '해'], careful: ['신', '유'] });
    for (const b of BRANCHES) {
      const m = ttiMatches(b);
      expect(m.good).toHaveLength(3);
      expect(m.careful.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('STEMS 목록은 10개 (세운 천간 계산 기준)', () => {
    expect(STEMS).toHaveLength(10);
  });
});
