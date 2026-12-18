/**
 * 띠별 궁합 — 두 띠(연지)의 지지 관계로 점수를 정한다. 결정적(같은 두 띠 → 같은 점수), 60~99.
 * 근거: 육합·삼합·방합은 더하고, 충·원진·형·해·파는 뺀다. 순서와 무관하다.
 */
import { TTI_PAIR_TEXT, TTI_RELATION_LINE } from '../content/ttiGunghap';
import { branchRelations, type RelationKind } from './branch-relations';
import { BRANCH_ANIMAL, BRANCHES, type Branch } from './constants';
import type { Mode } from './match';
import { hash01 } from './score';

const DELTA: Partial<Record<RelationKind, number>> = { 육합: 17, 삼합: 13, 방합: 5, 동일: 3, 충: -14, 원진: -10, 형: -8, 해: -8, 파: -6 };
/** 대표 관계 고르는 순서 — 좋은 관계와 조심할 관계가 함께 있으면 좋은 쪽을 먼저 */
const PRIMARY: RelationKind[] = ['육합', '삼합', '충', '원진', '형', '해', '파', '방합', '동일'];

export const ttiName = (b: Branch) => `${BRANCH_ANIMAL[b]}띠`;
const pairKey = (a: Branch, b: Branch) => (BRANCHES.indexOf(a) <= BRANCHES.indexOf(b) ? a + b : b + a);

export interface TtiGunghap {
  score: number;
  relations: RelationKind[];
  primary: RelationKind | '무난';
  label: string;
  text: string;
  line: string;
}

export function ttiGunghap(a: Branch, b: Branch, mode: Mode): TtiGunghap {
  const relations = branchRelations(a, b);
  const key = pairKey(a, b);
  const sum = relations.reduce((s, k) => s + (DELTA[k] ?? 0), 0);
  const jitter = Math.round(hash01(`${key}|tti`) * 4) - 2;
  const score = Math.max(60, Math.min(99, 77 + sum + jitter));
  const primary = PRIMARY.find((k) => relations.includes(k)) ?? '무난';
  const rel = TTI_RELATION_LINE[primary];
  return { score, relations, primary, label: rel.label, text: TTI_PAIR_TEXT[key], line: rel[mode] };
}

/** 잘 맞는 띠(육합·삼합)와 조심할 띠(충·원진) */
export function ttiMatches(a: Branch): { good: Branch[]; careful: Branch[] } {
  const good = BRANCHES.filter((b) => b !== a && branchRelations(a, b).some((k) => k === '육합' || k === '삼합'));
  const careful = BRANCHES.filter((b) => branchRelations(a, b).some((k) => k === '충' || k === '원진'));
  return { good, careful };
}
