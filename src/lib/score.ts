/**
 * 점수 카드 — 결정적(같은 입력 → 같은 점수), 60~99 범위.
 * 근거: 오행 균형, 십신 분포, 현재 대운과 일간의 관계. 운명을 단정하는 값이 아니라 참고용 지표다.
 */
import type { TenGod } from 'manseryeok';
import { ELEMENTS, type Element } from './constants';
import { currentDaeun, elementRelation, type DaeunRelation, type FullSaju, type SajuResult, type TodayPillar } from './saju';
import { STEM_ELEMENT } from './constants';
import { weakestElement } from './match';

export type ScoreKey = 'total' | 'wealth' | 'love' | 'career';
export interface ScoreItem { key: ScoreKey; label: string; value: number; basis: string[] }

/** FNV-1a 32bit → [0,1) */
export function hash01(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h / 0x100000000;
}

const clampScore = (x: number) => Math.max(60, Math.min(99, Math.round(60 + 39 * Math.max(0, Math.min(1, x)))));

const RELATION_WEIGHT: Record<DaeunRelation, number> = { 생: 1, 동류: 0.8, 비화: 0.72, 설기: 0.62, 극: 0.4 };

const GROUPS: Record<string, TenGod[]> = {
  비겁: ['비견', '겁재'], 식상: ['식신', '상관'], 재성: ['편재', '정재'], 관성: ['편관', '정관'], 인성: ['편인', '정인'],
};
function groupCount(full: FullSaju, g: keyof typeof GROUPS): number {
  return GROUPS[g].reduce((a, t) => a + (full.tenGodCounts[t] ?? 0), 0);
}
/** 0개=0.3, 1개=0.7, 2개=1, 3개 이상=0.85(과다) */
const presence = (n: number) => (n === 0 ? 0.3 : n === 1 ? 0.7 : n === 2 ? 1 : 0.85);

/** 오행 균형 0~1 (고를수록 1) */
export function balance01(counts: Record<Element, number>): number {
  const total = ELEMENTS.reduce((a, e) => a + counts[e], 0);
  const ideal = total / 5;
  const dev = ELEMENTS.reduce((a, e) => a + Math.abs(counts[e] - ideal), 0);
  const maxDev = 2 * (total - ideal);
  return maxDev > 0 ? 1 - dev / maxDev : 1;
}

export function computeScores(r: SajuResult): ScoreItem[] | null {
  const full = r.full;
  if (!full) return null;
  const bal = balance01(full.counts);
  const { current } = currentDaeun(full);
  const rel = elementRelation(r.dayElement, STEM_ELEMENT[current.pillar.heavenlyStem]);
  const dw = RELATION_WEIGHT[rel];
  const j = (k: string) => hash01(`${full.seedKey}|${r.ilju}|${k}`);
  const jae = groupCount(full, '재성'), sik = groupCount(full, '식상');
  const gwan = groupCount(full, '관성'), in_ = groupCount(full, '인성');

  const total = 0.45 * bal + 0.35 * dw + 0.2 * j('total');
  const wealth = 0.35 * presence(jae) + 0.15 * presence(sik) + 0.2 * dw + 0.1 * bal + 0.2 * j('wealth');
  const love = 0.35 * presence(Math.min(jae + gwan, 2)) + 0.2 * bal + 0.25 * dw + 0.2 * j('love');
  const career = 0.3 * presence(gwan) + 0.15 * presence(in_) + 0.2 * dw + 0.15 * bal + 0.2 * j('career');

  const balTxt = `오행 균형 ${Math.round(bal * 100)}%`;
  const dwTxt = `현재 대운 ${current.korean}(${rel})`;
  return [
    { key: 'total', label: '종합', value: clampScore(total), basis: [balTxt, dwTxt] },
    { key: 'wealth', label: '재물', value: clampScore(wealth), basis: [`재성 ${jae}개`, `식상 ${sik}개`, dwTxt] },
    { key: 'love', label: '연애', value: clampScore(love), basis: [`재성·관성 ${jae + gwan}개`, balTxt, dwTxt] },
    { key: 'career', label: '직업', value: clampScore(career), basis: [`관성 ${gwan}개`, `인성 ${in_}개`, dwTxt] },
  ];
}

/** 오늘 점수 — 오늘 일진과 내 일간의 관계 + 부족한 오행 보충 여부. 날짜가 바뀌면 달라진다. */
export function computeTodayScore(r: SajuResult, today: TodayPillar, dateKey: string): { value: number; basis: string[] } {
  const rel = elementRelation(r.dayElement, today.stemElement);
  const parts: string[] = [`오늘 일진 ${today.code}일 · 일간과 ${rel}`];
  let supplement = 0.5;
  let base = 0.6;
  if (r.full) {
    const weak = weakestElement(r.full.counts);
    if (weak.state === 'missing' || weak.state === 'weak') {
      const fills = today.stemElement === weak.element || today.branchElement === weak.element;
      supplement = fills ? 1 : 0.4;
      parts.push(fills ? `부족한 ${weak.element} 기운이 들어오는 날` : `부족한 기운: ${weak.element}`);
    }
    base = balance01(r.full.counts);
  }
  const seed = r.full ? r.full.seedKey : r.ilju;
  const x = 0.4 * RELATION_WEIGHT[rel] + 0.2 * supplement + 0.15 * base + 0.25 * hash01(`${seed}|${dateKey}|today`);
  return { value: clampScore(x), basis: parts };
}
