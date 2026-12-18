/**
 * 올해 총운 — 그해 세운(천간·지지)과 내 일간·일지·오행으로 문장을 고른다.
 * 12월에는 다가오는 해를 본다 (연말에 지나가는 해의 흐름을 읽는 건 의미가 적어서).
 */
import { getTenGod, type TenGod } from 'manseryeok';
import { BRANCH_YEAR, ELEMENT_YEAR, STEM_TRAIT, YEAR_BY_TENGOD } from '../content/yearFortune';
import { branchRelations, type RelationKind } from './branch-relations';
import { BRANCHES, ELEMENTS, STEMS, type Branch, type Stem } from './constants';
import type { Mode } from './match';
import type { SajuResult } from './saju';

/** 총운이 다루는 해: 1~11월은 올해, 12월은 다음 해 */
export function fortuneYear(now = new Date()): number {
  return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
}

const mod = (n: number, m: number) => ((n % m) + m) % m;
export function yearPillar(year: number): { stem: Stem; branch: Branch } {
  return { stem: STEMS[mod(year - 4, 10)], branch: BRANCHES[mod(year - 4, 12)] };
}

const RELATION_ORDER: RelationKind[] = ['육합', '삼합', '충', '형', '원진', '해', '파', '방합', '동일'];

export interface YearFortune {
  year: number;
  pillar: string;
  tenGod: TenGod;
  headline: string;
  summary: string;
  flow: string;
  strength: string;
  caution: string;
  advice: string;
}

export function yearFortune(r: SajuResult, mode: Mode, now = new Date()): YearFortune {
  const year = fortuneYear(now);
  const yp = yearPillar(year);
  const tenGod = getTenGod(r.dayStem, yp.stem);
  const y = YEAR_BY_TENGOD[tenGod][mode];
  const t = STEM_TRAIT[r.dayStem][mode];
  const rel = branchRelations(r.dayBranch, yp.branch);
  const relKey = RELATION_ORDER.find((k) => rel.includes(k));
  const relLine = relKey ? BRANCH_YEAR[relKey]?.[mode] : undefined;

  let rich: string | undefined;
  let lack: string | undefined;
  if (r.full) {
    const c = r.full.counts;
    const top = [...ELEMENTS].sort((a, b) => c[b] - c[a])[0];
    if (c[top] >= 3) rich = ELEMENT_YEAR[top][mode].rich;
    const empty = ELEMENTS.find((e) => c[e] === 0);
    if (empty) lack = ELEMENT_YEAR[empty][mode].lack;
  }

  const intro = mode === 'A'
    ? `${r.dayStem}${r.dayElement} 일간에게 ${year}년(${yp.stem}${yp.branch}년)은 ${tenGod}의 해예요.`
    : `${r.dayStem}${r.dayElement} 일간인 당신 곁에 ${year}년(${yp.stem}${yp.branch}년)에는 ${tenGod}의 기운이 함께해요.`;

  const join = (...xs: (string | undefined)[]) => xs.filter(Boolean).join(' ');
  return {
    year,
    pillar: `${yp.stem}${yp.branch}`,
    tenGod,
    headline: y.headline,
    summary: join(intro, y.summary),
    flow: join(y.flow, relLine),
    strength: join(t.strength, rich),
    caution: join(t.caution, lack),
    advice: y.advice,
  };
}
