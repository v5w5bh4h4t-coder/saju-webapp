/**
 * 점수 카드 — 결정적(같은 입력 → 같은 점수), 60~99 범위.
 * 근거: 오행 균형, 십신 분포, 현재 대운과 일간의 관계. 운명을 단정하는 값이 아니라 참고용 지표다.
 */
import type { TenGod } from 'manseryeok';
import { ELEMENTS, type Element } from './constants';
import { currentDaeun, elementRelation, type DaeunRelation, type FullSaju, type SajuResult, type TodayPillar } from './saju';
import { BRANCH_ELEMENT, STEM_ELEMENT } from './constants';
import { weakestElement } from './match';

export type ScoreKey = 'total' | 'wealth' | 'love' | 'career' | 'strength' | 'potential' | 'resilience';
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

/** 직설 모드: 종합 + 재물·연애·직업 */
export function scoresForModeA(r: SajuResult): ScoreItem[] | null {
  return computeScores(r);
}

/**
 * 응원 모드: 종합(같은 값) + 강점·잠재력·회복력.
 * 기본 사주가 같으니 종합은 같고, 보여 주는 지표를 다르게 한다.
 */
export function scoresForModeB(r: SajuResult): ScoreItem[] | null {
  const base = computeScores(r);
  const full = r.full;
  if (!base || !full) return null;
  const bal = balance01(full.counts);
  const { current } = currentDaeun(full);
  const rel = elementRelation(r.dayElement, STEM_ELEMENT[current.pillar.heavenlyStem]);
  const dw = RELATION_WEIGHT[rel];
  const j = (k: string) => hash01(`${full.seedKey}|${r.ilju}|${k}`);
  const bi = groupCount(full, '비겁'), in_ = groupCount(full, '인성');
  const sik = groupCount(full, '식상'), jae = groupCount(full, '재성');
  const self = full.counts[r.dayElement];

  // 강점: 나를 받쳐 주는 힘(비겁·인성)과 일간 오행의 존재감
  const strength = 0.35 * presence(Math.min(bi + in_, 2)) + 0.2 * presence(Math.min(self, 3)) + 0.2 * bal + 0.25 * j('strength');
  // 잠재력: 밖으로 펼치는 힘(식상·재성)과 지금 대운의 도움
  const potential = 0.3 * presence(sik) + 0.15 * presence(jae) + 0.3 * dw + 0.25 * j('potential');
  // 회복력: 채워 주는 힘(인성)과 오행 균형
  const resilience = 0.3 * presence(in_) + 0.3 * bal + 0.15 * dw + 0.25 * j('resilience');

  const balTxt = `오행 균형 ${Math.round(bal * 100)}%`;
  return [
    base[0],
    { key: 'strength', label: '강점', value: clampScore(strength), basis: [`비겁·인성 ${bi + in_}개`, `${r.dayElement} ${self}개`] },
    { key: 'potential', label: '잠재력', value: clampScore(potential), basis: [`식상 ${sik}개`, `재성 ${jae}개`, `대운 ${current.korean}(${rel})`] },
    { key: 'resilience', label: '회복력', value: clampScore(resilience), basis: [`인성 ${in_}개`, balTxt] },
  ];
}

const MISSING_NOTE: Record<Element, string> = {
  목: '새 일을 벌이는 힘이 약해서, 시작을 자꾸 미루기 쉬워요',
  화: '표현이 적어서, 속마음이 상대에게 잘 안 전해지기 쉬워요',
  토: '중심을 잡아 줄 기운이 적어서, 계획이 쉽게 흔들려요',
  금: '끊고 정리하는 힘이 약해서, 결정을 미루기 쉬워요',
  수: '쉬면서 생각을 정리하는 틈이 부족해서, 무리하기 쉬워요',
};
const EXCESS_NOTE: Record<Element, string> = {
  목: '벌여 놓은 일이 많아져서, 마무리가 밀리기 쉬워요',
  화: '감정이 빨리 달아올라서, 말이 앞서기 쉬워요',
  토: '한번 정한 걸 잘 안 바꿔서, 고집으로 보이기 쉬워요',
  금: '기준이 높아서, 나와 남을 몰아붙이기 쉬워요',
  수: '생각이 많아져서, 걱정이 행동보다 앞서기 쉬워요',
};

/** 직설 모드 '주의 지표' 한 줄 — 비어 있는 오행 > 넘치는 오행 > 가장 낮은 지표 순 */
export function cautionIndicator(r: SajuResult, scores: ScoreItem[]): string | null {
  const full = r.full;
  if (!full) return null;
  const missing = ELEMENTS.find((e) => full.counts[e] === 0);
  if (missing) return `${missing} 기운 0개 — ${MISSING_NOTE[missing]}.`;
  const excess = [...ELEMENTS].sort((a, b) => full.counts[b] - full.counts[a])[0];
  if (full.counts[excess] >= 4) return `${excess} 기운 ${full.counts[excess]}개 — ${EXCESS_NOTE[excess]}.`;
  const low = scores.filter((s) => s.key !== 'total').sort((a, b) => a.value - b.value)[0];
  return `${low.label} ${low.value}점 — 세 지표 중 가장 낮아요. 올해는 ${low.label} 쪽을 한 번 더 챙겨 보세요.`;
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

/**
 * 일주만으로 본 종합 점수 — 생년월일 없이 일주 코드만 있을 때(공유 링크 미리보기·?ilju= 진입) 쓴다.
 * 근거: 일간과 일지(배우자 자리)의 오행 관계 + 일주별 고정 보정. 같은 일주면 언제나 같은 값.
 * 생년월일로 계산한 개인 종합 점수와는 다를 수 있다.
 */
export function iljuBaseScore(ilju: string): { value: number; basis: string } {
  const stemEl = STEM_ELEMENT[ilju[0] as keyof typeof STEM_ELEMENT];
  const branchEl = BRANCH_ELEMENT[ilju[1] as keyof typeof BRANCH_ELEMENT];
  const rel = elementRelation(stemEl, branchEl);
  const value = clampScore(0.55 * RELATION_WEIGHT[rel] + 0.45 * hash01(`ilju|${ilju}|total`));
  return { value, basis: `일간 ${ilju[0]}${stemEl} · 일지 ${ilju[1]}${branchEl} (${rel})` };
}
