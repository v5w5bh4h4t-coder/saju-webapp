/**
 * 2027 신년운세 — 세운(歲運) 정미(丁未)년을 내 사주와 맞대어 본다.
 * 풀이 문장은 saju-data.json(십신·오행)만 쓰고, 계산은 manseryeok 결과에서 파생한다.
 */
import { getBranchTenGod, getTenGod, type TenGod } from 'manseryeok';
import { branchRelations, type RelationKind } from './branch-relations';
import { BRANCH_ELEMENT, STEM_ELEMENT, type Branch, type Element, type Stem } from './constants';
import { elementState, sajuData, type ElementState } from './match';
import { elementRelation, type DaeunRelation, type SajuResult } from './saju';
import { balance01, hash01 } from './score';

export const YEAR = 2027;
export const YEAR_STEM: Stem = '정';
export const YEAR_BRANCH: Branch = '미';
export const YEAR_CODE = '정미';
export const YEAR_HANJA = '丁未';

export interface ElementShift { element: Element; before: number; after: number; from: ElementState; to: ElementState; text: string | null }

export interface NewYearReading {
  stemTenGod: TenGod;
  branchTenGod: TenGod;
  stemRelation: DaeunRelation;
  branchRelations: RelationKind[];
  shifts: ElementShift[] | null;
  daeun: { korean: string; age: number } | null;
  ageIn2027: number | null;
  score: number;
}

/** 일간·일지만으로 알 수 있는 것 (일주 페이지·띠별 페이지에서도 사용) */
export function yearBasics(dayStem: Stem, dayBranch: Branch) {
  return {
    stemTenGod: getTenGod(dayStem, YEAR_STEM),
    branchTenGod: getBranchTenGod(dayStem, YEAR_BRANCH),
    stemRelation: elementRelation(STEM_ELEMENT[dayStem], STEM_ELEMENT[YEAR_STEM]),
    branchRelations: branchRelations(dayBranch, YEAR_BRANCH),
  };
}

const RELATION_WEIGHT: Record<DaeunRelation, number> = { 생: 1, 동류: 0.8, 비화: 0.72, 설기: 0.62, 극: 0.42 };
const BRANCH_WEIGHT: Partial<Record<RelationKind, number>> = { 육합: 0.12, 삼합: 0.1, 방합: 0.06, 동일: 0.04, 충: -0.08, 형: -0.05, 해: -0.04, 파: -0.03, 원진: -0.04 };

export function computeNewYear(r: SajuResult): NewYearReading {
  const b = yearBasics(r.dayStem, r.dayBranch);
  let shifts: ElementShift[] | null = null;
  let daeun: NewYearReading['daeun'] = null;
  let ageIn2027: number | null = null;
  let bal = 0.6;
  let supplement = 0.5;

  if (r.full) {
    const full = r.full;
    const add: Partial<Record<Element, number>> = {};
    add[STEM_ELEMENT[YEAR_STEM]] = (add[STEM_ELEMENT[YEAR_STEM]] ?? 0) + 1;
    add[BRANCH_ELEMENT[YEAR_BRANCH]] = (add[BRANCH_ELEMENT[YEAR_BRANCH]] ?? 0) + 1;
    shifts = (Object.keys(add) as Element[]).map((el) => {
      const before = full.counts[el], after = before + add[el]!;
      const from = elementState(before), to = elementState(after);
      return { element: el, before, after, from, to, text: from !== to ? sajuData().fiveElements[el][to] : null };
    });
    // 부족(0~1개)한 오행을 올해가 채워 주면 가점
    supplement = shifts.some((s) => s.before <= 1) ? 1 : shifts.some((s) => s.after >= 4) ? 0.35 : 0.55;
    bal = balance01(full.counts);
    ageIn2027 = YEAR - full.solar.year;
    const lp = full.luck.pillars.find((p) => ageIn2027! >= p.age && ageIn2027! < p.age + 10);
    if (lp) daeun = { korean: lp.korean, age: lp.age };
  }

  const branchAdj = b.branchRelations.reduce((a, k) => a + (BRANCH_WEIGHT[k] ?? 0), 0);
  const seed = r.full ? r.full.seedKey : r.ilju;
  const x = 0.38 * RELATION_WEIGHT[b.stemRelation] + 0.2 * supplement + 0.15 * bal + 0.27 * hash01(`${seed}|${YEAR}|year`) + branchAdj;
  const score = Math.max(60, Math.min(99, Math.round(60 + 39 * Math.max(0, Math.min(1, x)))));
  return { ...b, shifts, daeun, ageIn2027, score };
}
