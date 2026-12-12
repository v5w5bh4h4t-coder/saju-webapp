import { describe, expect, it } from 'vitest';
import { drawCard, sideOf, TAROT_CARDS } from './tarot';
import { TABS } from '../components/Layout';

describe('tarot data', () => {
  it('메이저 아르카나 22장, 번호 0~21', () => {
    expect(TAROT_CARDS).toHaveLength(22);
    expect(TAROT_CARDS.map((c) => c.id)).toEqual(Array.from({ length: 22 }, (_, i) => i));
    expect(new Set(TAROT_CARDS.map((c) => c.name)).size).toBe(22);
  });
  it('정·역방향마다 키워드 3개, 해석·조언은 해요체', () => {
    for (const c of TAROT_CARDS) {
      expect(c.symbol, c.name).toBeTruthy();
      for (const s of [c.upright, c.reversed]) {
        expect(s.keywords, c.name).toHaveLength(3);
        expect(s.meaning.length, c.name).toBeGreaterThan(40);
        expect(s.meaning.trim(), c.name).toMatch(/요\.$/);
        expect(s.advice.trim(), c.name).toMatch(/요\.$/);
        expect(s.meaning + s.advice, c.name).not.toMatch(/참고용|파멸|저주/);
      }
    }
  });
});

describe('drawCard', () => {
  it('난수로 카드와 방향을 정한다', () => {
    const seq = (xs: number[]) => { let i = 0; return () => xs[i++]; };
    const a = drawCard(seq([0, 0.7]));
    expect(a.card.id).toBe(0);
    expect(a.reversed).toBe(false);
    const b = drawCard(seq([0.999, 0.2]));
    expect(b.card.id).toBe(21);
    expect(b.reversed).toBe(true);
    expect(sideOf(b)).toBe(b.card.reversed);
  });
  it('기본 난수로 22장 모두 나오고 역방향도 섞인다', () => {
    const seen = new Set<number>(); let rev = 0;
    for (let i = 0; i < 3000; i++) { const d = drawCard(); seen.add(d.card.id); if (d.reversed) rev++; }
    expect(seen.size).toBe(22);
    expect(rev).toBeGreaterThan(1200);
    expect(rev).toBeLessThan(1800);
  });
});

describe('tab bar', () => {
  it('홈/사주/궁합/타로/별자리/꿈해몽 순서', () => {
    expect(TABS.map((t) => t.label)).toEqual(['홈', '사주', '궁합', '타로', '별자리', '꿈해몽']);
  });
});
