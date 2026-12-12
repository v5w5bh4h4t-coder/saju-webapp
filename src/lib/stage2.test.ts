import { beforeAll, describe, expect, it } from 'vitest';
import { branchRelations } from './branch-relations';
import { computeNewYear, yearBasics } from './newyear';
import { loadSajuData } from './match';
import { calculateSaju, iljuOnlyResult } from './saju';
import { COLUMNS } from '../content/columns';
import { iljuSlug, TTI_SLUG } from './slugs';
import { SIXTY } from './constants';

beforeAll(async () => { await loadSajuData(); });

describe('branch relations (정미년 미 기준)', () => {
  it('대표 관계', () => {
    expect(branchRelations('오', '미')).toEqual(expect.arrayContaining(['육합', '방합']));
    expect(branchRelations('축', '미')).toEqual(expect.arrayContaining(['충', '형']));
    expect(branchRelations('해', '미')).toContain('삼합');
    expect(branchRelations('자', '미')).toEqual(expect.arrayContaining(['해', '원진']));
    expect(branchRelations('술', '미')).toEqual(expect.arrayContaining(['형', '파']));
    expect(branchRelations('미', '미')).toEqual(['동일']);
    expect(branchRelations('신', '미')).toEqual([]);
  });
});

describe('newyear', () => {
  it('일간별 정화 십신', () => {
    expect(yearBasics('갑', '자').stemTenGod).toBe('상관');
    expect(yearBasics('계', '유').stemTenGod).toBe('편재');
    expect(yearBasics('정', '미').stemTenGod).toBe('비견');
  });
  it('점수 결정적·범위', () => {
    const r = calculateSaju({ year: 1992, month: 10, day: 24, calendar: 'solar', leap: false, hour: 'unknown', gender: 'none' }, new Date(2026, 11, 11));
    const a = computeNewYear(r), b = computeNewYear(r);
    expect(a).toEqual(b);
    for (const c of SIXTY) {
      const s = computeNewYear(iljuOnlyResult(c)).score;
      expect(s).toBeGreaterThanOrEqual(60); expect(s).toBeLessThanOrEqual(99);
    }
    expect(a.ageIn2027).toBe(35);
  });
});

describe('content', () => {
  it('칼럼 1,500~2,500자, FAQ 3~5개, 관련 칼럼 2개, 마지막 문장은 무료 사주 안내', () => {
    for (const c of COLUMNS) {
      const len = c.sections.flatMap((s) => s.paras).join('').length;
      expect(len, c.slug).toBeGreaterThanOrEqual(1500);
      expect(len, c.slug).toBeLessThanOrEqual(2500);
      expect(c.faq.length).toBeGreaterThanOrEqual(3);
      expect(c.faq.length).toBeLessThanOrEqual(5);
      expect(c.related).toHaveLength(2);
      for (const r of c.related) expect(COLUMNS.some((o) => o.slug === r), `${c.slug} → ${r}`).toBe(true);
      const lastParas = c.sections[c.sections.length - 1].paras;
      const last = lastParas[lastParas.length - 1];
      expect(last, c.slug).toMatch(/아래.*(링크|무료 사주)/);
    }
  });
  it('슬러그 유일', () => {
    expect(new Set(SIXTY.map(iljuSlug)).size).toBe(60);
    expect(new Set(Object.values(TTI_SLUG)).size).toBe(12);
  });
});
