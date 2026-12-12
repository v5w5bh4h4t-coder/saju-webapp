/**
 * 궁합 — 두 사람의 일주로 계산한다. 결정적(같은 두 일주 → 같은 점수), 60~99.
 * 근거: 일간 오행의 상생·상극, 일간끼리의 천간합, 일지끼리의 합·충, 서로 부족한 오행을 채워 주는지.
 */
import { branchRelations, type RelationKind } from './branch-relations';
import { CTRL, ELEMENTS, GEN, type Element, type Stem } from './constants';
import type { Mode } from './match';
import type { SajuResult } from './saju';
import { hash01 } from './score';

export type StemBond = '천간합' | '같은 기운' | '내가 생함' | '상대가 생함' | '내가 극함' | '상대가 극함';

const STEM_HAP: [Stem, Stem][] = [['갑', '기'], ['을', '경'], ['병', '신'], ['정', '임'], ['무', '계']];
const isStemHap = (a: Stem, b: Stem) => STEM_HAP.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export function stemBond(a: SajuResult, b: SajuResult): StemBond {
  if (isStemHap(a.dayStem, b.dayStem)) return '천간합';
  const ea = a.dayElement, eb = b.dayElement;
  if (ea === eb) return '같은 기운';
  if (GEN[ea] === eb) return '내가 생함';
  if (GEN[eb] === ea) return '상대가 생함';
  if (CTRL[ea] === eb) return '내가 극함';
  return '상대가 극함';
}

const BOND_WEIGHT: Record<StemBond, number> = { 천간합: 1, '상대가 생함': 0.86, '내가 생함': 0.82, '같은 기운': 0.7, '내가 극함': 0.5, '상대가 극함': 0.46 };
const BRANCH_WEIGHT: Partial<Record<RelationKind, number>> = { 육합: 0.14, 삼합: 0.1, 방합: 0.05, 동일: 0.03, 충: -0.12, 원진: -0.07, 형: -0.05, 해: -0.05, 파: -0.03 };

export interface GunghapResult {
  score: number;
  bond: StemBond;
  branch: RelationKind[];
  /** 서로 부족한(0~1개) 오행을 상대가 2개 이상 가진 경우 */
  fills: { toMe: Element[]; toYou: Element[] };
  basis: string[];
}

function fillsOf(need: SajuResult, give: SajuResult): Element[] {
  if (!need.full || !give.full) return [];
  return ELEMENTS.filter((e) => need.full!.counts[e] <= 1 && give.full!.counts[e] >= 2);
}

export function computeGunghap(a: SajuResult, b: SajuResult): GunghapResult {
  const bond = stemBond(a, b);
  const branch = branchRelations(a.dayBranch, b.dayBranch);
  const fills = { toMe: fillsOf(a, b), toYou: fillsOf(b, a) };
  const fillScore = Math.min(1, (fills.toMe.length + fills.toYou.length) / 3);
  const branchAdj = branch.reduce((s, k) => s + (BRANCH_WEIGHT[k] ?? 0), 0);
  // 순서와 무관한 시드: 두 일주를 정렬해서 쓴다
  const seed = [a.full?.seedKey ?? a.ilju, b.full?.seedKey ?? b.ilju].sort().join('&');
  const x = 0.45 * BOND_WEIGHT[bond] + 0.2 * fillScore + 0.2 * hash01(`${seed}|gunghap`) + 0.12 + branchAdj;
  const score = Math.max(60, Math.min(99, Math.round(60 + 39 * Math.max(0, Math.min(1, x)))));
  const basis = [`일간 ${a.dayStem}${a.dayElement} · ${b.dayStem}${b.dayElement} — ${bond}`];
  basis.push(branch.length ? `일지 ${a.dayBranch}·${b.dayBranch} ${branch.filter((k) => k !== '동일').join('·') || '같은 지지'}` : `일지 ${a.dayBranch}·${b.dayBranch} 무난`);
  if (fills.toMe.length || fills.toYou.length) basis.push(`서로 채워 주는 오행 ${[...new Set([...fills.toMe, ...fills.toYou])].join('·')}`);
  return { score, bond, branch, fills, basis };
}

const BOND_LINE: Record<StemBond, Record<Mode, string>> = {
  천간합: {
    A: '일간끼리 합이 드는 사이라 처음부터 끌림이 커. 대신 너무 붙어 있으면 각자 할 일을 놓치니까, 따로 있는 시간도 꼭 챙겨.',
    B: '일간끼리 합이 드는, 만나자마자 통하는 인연이야. 서로 옆에 있으면 저절로 힘이 나는 사이야.',
  },
  '같은 기운': {
    A: '같은 오행이라 말이 잘 통하는데, 고집도 똑같아서 한번 부딪히면 둘 다 안 물러서. 먼저 숙이는 쪽이 이기는 거야.',
    B: '같은 기운을 타고나서 친구처럼 편한 사이야. 굳이 설명 안 해도 서로를 알아봐.',
  },
  '내가 생함': {
    A: '내가 상대를 챙기고 밀어주는 구조야. 좋긴 한데 계속 주기만 하면 지쳐. 받고 싶은 건 말로 해야 돼.',
    B: '네가 상대를 키워 주는 사이야. 네 덕분에 상대가 점점 단단해지고, 그걸 상대도 알고 있어.',
  },
  '상대가 생함': {
    A: '상대가 나를 받쳐 주는 구조야. 편하다고 기대기만 하면 상대가 지쳐. 고맙다는 말은 아끼지 마.',
    B: '상대가 너를 든든하게 받쳐 주는 사이야. 같이 있으면 마음이 놓이는 인연이야.',
  },
  '내가 극함': {
    A: '내가 상대를 이끌고 정리해 주는 구조야. 그게 지나치면 잔소리가 되니까, 고쳐 주고 싶을 때 한 번만 참아.',
    B: '네가 방향을 잡아 주는 사이야. 상대는 네 덕분에 흔들리지 않고 갈 수 있어.',
  },
  '상대가 극함': {
    A: '상대가 나를 다잡는 구조라 가끔 숨 막힐 수 있어. 서운한 건 쌓지 말고 그때그때 짧게 말해.',
    B: '상대가 너를 단단하게 만들어 주는 사이야. 같이 있으면 네가 더 좋은 쪽으로 달라져.',
  },
};

const BRANCH_LINE: Partial<Record<RelationKind, Record<Mode, string>>> = {
  육합: { A: '일지도 육합이라 생활 리듬까지 잘 맞아.', B: '일지도 육합이라 같이 지낼수록 더 잘 맞아.' },
  삼합: { A: '일지가 삼합으로 이어져서 같은 목표가 생기면 힘이 확 붙어.', B: '일지가 삼합으로 이어져 같은 꿈을 꾸기 좋은 사이야.' },
  충: { A: '다만 일지끼리 충이라 생활 방식이 정반대야. 집안일·돈 쓰는 법은 처음부터 정해 두는 게 싸움을 줄여.', B: '일지끼리 충이라 서로 달라서 더 끌리는 사이야. 다른 점을 재미로 보면 돼.' },
  원진: { A: '일지끼리 원진이라 별것 아닌 일로 서운함이 쌓이기 쉬워. 그날 일은 그날 풀어.', B: '일지끼리 원진이라 가끔 서운할 수 있지만, 대화 한 번이면 금방 풀려.' },
  형: { A: '일지끼리 형이라 말 한마디에 날이 서기 쉬워. 중요한 얘기는 문자보다 얼굴 보고 해.', B: '일지끼리 형이 있어서 서로를 다듬어 주는 사이이기도 해.' },
};

/** 한 줄 풀이: 일간 관계 문장 + (있으면) 일지 관계 문장 */
export function gunghapLine(g: GunghapResult, mode: Mode): string {
  const main = BOND_LINE[g.bond][mode];
  const k = (['육합', '삼합', '충', '원진', '형'] as RelationKind[]).find((x) => g.branch.includes(x));
  const sub = k ? BRANCH_LINE[k]?.[mode] : null;
  return sub ? `${main} ${sub}` : main;
}
