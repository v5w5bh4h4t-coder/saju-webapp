/**
 * 삼재 확인 — 태어난 해의 띠(입춘 기준 연지)로 본다. 브라우저 안에서만 계산한다.
 * 신자진(원숭이·쥐·용) → 인묘진년, 인오술(호랑이·말·개) → 신유술년,
 * 사유축(뱀·닭·소) → 해자축년, 해묘미(돼지·토끼·양) → 사오미년. 첫해 들삼재, 둘째 해 눌삼재, 셋째 해 날삼재.
 */
import { calculateFourPillars } from 'manseryeok';
import { branchRelations } from './branch-relations';
import { BRANCHES, BRANCH_ANIMAL, type Branch } from './constants';
import type { SajuResult } from './saju';
import { yearPillar } from './yearFortune';

export type SamjaeStage = '들삼재' | '눌삼재' | '날삼재';
export const STAGES: SamjaeStage[] = ['들삼재', '눌삼재', '날삼재'];

/** 띠 묶음과 그 묶음의 삼재 첫해 지지 */
export const SAMJAE_GROUPS: { members: [Branch, Branch, Branch]; start: Branch }[] = [
  { members: ['신', '자', '진'], start: '인' },
  { members: ['인', '오', '술'], start: '신' },
  { members: ['사', '유', '축'], start: '해' },
  { members: ['해', '묘', '미'], start: '사' },
];

const mod = (n: number, m: number) => ((n % m) + m) % m;
const branchOfYear = (y: number) => yearPillar(y).branch;

export function groupOf(b: Branch) {
  return SAMJAE_GROUPS.find((g) => g.members.includes(b))!;
}

/** 그해가 이 띠에게 삼재 몇 년째인지 (아니면 null) */
export function stageOf(birthBranch: Branch, year: number): SamjaeStage | null {
  const start = BRANCHES.indexOf(groupOf(birthBranch).start);
  const k = mod(BRANCHES.indexOf(branchOfYear(year)) - start, 12);
  return k < 3 ? STAGES[k] : null;
}

/** 지금 삼재면 이번 삼재 3년, 아니면 다음 삼재 3년 */
export function samjaeYears(birthBranch: Branch, year: number): number[] {
  const start = BRANCHES.indexOf(groupOf(birthBranch).start);
  const k = mod(BRANCHES.indexOf(branchOfYear(year)) - start, 12);
  const first = k < 3 ? year - k : year + (12 - k);
  return [first, first + 1, first + 2];
}

/** 그해 삼재인 띠 세 개 */
export function samjaeAnimals(year: number): { stage: SamjaeStage; members: Branch[] } | null {
  const yb = BRANCHES.indexOf(branchOfYear(year));
  for (const g of SAMJAE_GROUPS) {
    const k = mod(yb - BRANCHES.indexOf(g.start), 12);
    if (k < 3) return { stage: STAGES[k], members: g.members };
  }
  return null;
}

export interface Samjae {
  year: number;
  birthBranch: Branch;
  ttiName: string;
  stage: SamjaeStage | null;
  years: number[];
  /** 그해 지지가 내 띠와 삼합·육합이면 복삼재로 풀이할 여지 */
  helped: boolean;
}

/** 생년월일(양력으로 바뀐 날짜)의 연주 지지 — 입춘 전이면 앞 해 띠가 된다 */
export function birthYearBranch(r: SajuResult): Branch {
  if (!r.full) throw new Error('생년월일이 필요해요');
  const s = r.full.solar;
  return calculateFourPillars({ year: s.year, month: s.month, day: s.day, hour: 12, minute: 0 }).year.earthlyBranch as Branch;
}

export function computeSamjae(r: SajuResult, year: number): Samjae {
  const b = birthYearBranch(r);
  const yb = branchOfYear(year);
  const rel = branchRelations(b, yb);
  return {
    year,
    birthBranch: b,
    ttiName: `${BRANCH_ANIMAL[b]}띠`,
    stage: stageOf(b, year),
    years: samjaeYears(b, year),
    helped: rel.includes('삼합') || rel.includes('육합'),
  };
}
