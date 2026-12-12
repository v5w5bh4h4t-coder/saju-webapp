/** 지지 관계표 — 육합·삼합·방합·충·형·해·파·원진. 명리 기본 규칙(사실 정보)만 담는다. */
import type { Branch } from './constants';

export type RelationKind = '동일' | '육합' | '삼합' | '방합' | '충' | '형' | '해' | '파' | '원진';

const pair = (list: string[]) => list.map((s) => [s[0], s[1]] as [Branch, Branch]);
const YUKHAP = pair(['자축', '인해', '묘술', '진유', '사신', '오미']);
const CHUNG = pair(['자오', '축미', '인신', '묘유', '진술', '사해']);
const HAE = pair(['자미', '축오', '인사', '묘진', '신해', '유술']);
const PA = pair(['자유', '축진', '인해', '묘오', '사신', '술미']);
const WONJIN = pair(['자미', '축오', '인유', '묘신', '진해', '사술']);
const HYEONG_PAIR = pair(['인사', '사신', '인신', '축술', '술미', '축미', '자묘']);
const SAMHAP = ['신자진', '해묘미', '인오술', '사유축'];
const BANGHAP = ['인묘진', '사오미', '신유술', '해자축'];

const hasPair = (list: [Branch, Branch][], a: Branch, b: Branch) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const inGroup = (groups: string[], a: Branch, b: Branch) => groups.some((g) => a !== b && g.includes(a) && g.includes(b));

export const RELATION_DESC: Record<RelationKind, string> = {
  동일: '같은 지지가 겹치는 관계예요. 그 지지의 성향이 한층 또렷해지는 해로 읽어요.',
  육합: '두 지지가 짝을 이뤄 묶이는 관계예요. 사람·일이 맞물리고 협력이 붙기 쉬운 흐름으로 읽어요.',
  삼합: '세 지지가 모여 한 기운을 이루는 관계 중 두 자리가 만난 경우예요. 뜻이 맞는 쪽으로 힘이 모이기 쉬워요.',
  방합: '같은 계절(방위)에 속한 지지끼리의 관계예요. 비슷한 기운이 더해져 흐름이 한쪽으로 모여요.',
  충: '정반대 자리에서 마주 보는 관계예요. 이동·변화·재정비가 생기기 쉬워, 미리 계획을 세워 두면 변화를 기회로 쓸 수 있어요.',
  형: '서로 긴장을 주고받는 관계예요. 규칙·서류·말을 한 번 더 확인하는 습관이 도움이 돼요.',
  해: '서로의 짝(육합)을 방해하는 관계예요. 가까운 관계의 오해를 대화로 먼저 풀어 두면 좋아요.',
  파: '짜인 것이 흐트러지기 쉬운 관계예요. 일정과 약속을 여유 있게 잡아 두면 부담이 줄어요.',
  원진: '이유 없이 서운함이 쌓이기 쉬운 관계로 봐요. 감정을 쌓아 두지 말고 그때그때 말로 풀면 돼요.',
};

/** a(내 지지)와 b(해당 해의 지지) 사이의 관계 목록 */
export function branchRelations(a: Branch, b: Branch): RelationKind[] {
  const out: RelationKind[] = [];
  if (a === b) out.push('동일');
  if (hasPair(YUKHAP, a, b)) out.push('육합');
  if (inGroup(SAMHAP, a, b)) out.push('삼합');
  if (inGroup(BANGHAP, a, b)) out.push('방합');
  if (hasPair(CHUNG, a, b)) out.push('충');
  if (hasPair(HYEONG_PAIR, a, b)) out.push('형');
  if (hasPair(HAE, a, b)) out.push('해');
  if (hasPair(PA, a, b)) out.push('파');
  if (hasPair(WONJIN, a, b)) out.push('원진');
  return out;
}
