/**
 * 별자리 — zodiac-data.json의 문장만 쓴다. 날짜 범위도 데이터의 dates 필드에서 읽는다.
 */
import raw from '../../zodiac-data.json';
import type { Element } from './constants';
import { hash01 } from './score';

export type ZodiacElement = '불' | '흙' | '공기' | '물';

export interface ZodiacSign {
  id: string;
  name: string;
  symbol: string;
  dates: string;
  element: ZodiacElement;
  ruler: string;
  keywords: { personality: string[]; strength: string[]; caution: string[] };
  lucky: { color: string; day: string; number: number };
  modeA: { title: string; line: string; caution: string; solution: string };
  modeB: { title: string; line: string; action: string; cheerLine: string };
  shareLine: string;
}

const ORDER = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const DATA = (raw as unknown as { signs: Record<string, Omit<ZodiacSign, 'id'>> }).signs;

/** 양자리부터 물고기자리 순서 */
export const SIGNS: ZodiacSign[] = ORDER.filter((id) => DATA[id]).map((id) => ({ id, ...DATA[id] }));

/** "3월 21일 ~ 4월 19일" → 시작 [3,21] */
function startOf(s: ZodiacSign): [number, number] {
  const m = s.dates.match(/(\d+)월\s*(\d+)일/);
  return m ? [Number(m[1]), Number(m[2])] : [1, 1];
}

/** 생월·생일 → 별자리 */
export function signOf(month: number, day: number): ZodiacSign {
  const key = month * 100 + day;
  // 시작일이 가장 늦으면서 key 이하인 별자리. 없으면(1월 초) 시작일이 가장 늦은 별자리(염소자리).
  const sorted = [...SIGNS].sort((a, b) => {
    const [am, ad] = startOf(a), [bm, bd] = startOf(b);
    return am * 100 + ad - (bm * 100 + bd);
  });
  let hit = sorted[sorted.length - 1];
  for (const s of sorted) {
    const [m, d] = startOf(s);
    if (m * 100 + d <= key) hit = s;
  }
  return hit;
}

export const zodiacPath = (s: ZodiacSign) => `zodiac/${s.name}/`;
export const signByName = (name: string) => SIGNS.find((s) => s.name === name);

/** 오늘의 별자리 한 줄 — 그 별자리 문장 가운데 날짜로 하나를 고른다 (같은 날엔 같은 문장) */
export function todayZodiacLine(s: ZodiacSign, dateKey: string): string {
  const pool = [s.modeB.line, s.modeA.line, s.modeB.action, s.modeA.solution, s.modeB.cheerLine, s.modeA.caution];
  return pool[Math.floor(hash01(`${dateKey}|${s.id}|zodiac`) * pool.length)];
}

/** 별자리 원소 ↔ 사주 오행 (느슨한 비유: 공기 = 바람(목)·결단(금)) */
export const ELEMENT_BRIDGE: Record<ZodiacElement, Element[]> = { 불: ['화'], 흙: ['토'], 물: ['수'], 공기: ['목', '금'] };
export const ELEMENT_BRIDGE_NOTE: Record<ZodiacElement, string> = {
  불: '불의 별자리는 사주의 화(火)처럼 뜨겁게 표현하고 앞장서는 기운이에요.',
  흙: '흙의 별자리는 사주의 토(土)처럼 버티고 쌓아 가는 기운이에요.',
  물: '물의 별자리는 사주의 수(水)처럼 깊이 느끼고 흐름을 읽는 기운이에요.',
  공기: '공기의 별자리는 사주의 목(木)·금(金)처럼 바람같이 퍼지고, 이성으로 가르는 기운과 닮았어요.',
};
export function signsForElement(el: Element): ZodiacSign[] {
  return SIGNS.filter((s) => ELEMENT_BRIDGE[s.element].includes(el));
}

/** 별자리 궁합 — 원소 관계(같은 원소·불↔공기·흙↔물은 잘 맞고, 불↔물·흙↔공기는 부딪히기 쉬움) */
export type MatchKind = 'same' | 'good' | 'tension' | 'neutral';
export function matchKind(a: ZodiacElement, b: ZodiacElement): MatchKind {
  if (a === b) return 'same';
  const pair = [a, b].sort().join('');
  if (pair === ['불', '공기'].sort().join('') || pair === ['흙', '물'].sort().join('')) return 'good';
  if (pair === ['불', '물'].sort().join('') || pair === ['흙', '공기'].sort().join('')) return 'tension';
  return 'neutral';
}
export const MATCH_LABEL: Record<MatchKind, string> = { same: '척하면 척', good: '서로 채워 줌', tension: '밀당 주의', neutral: '무난함' };
export const MATCH_NOTE: Record<MatchKind, string> = {
  same: '같은 원소라 말 안 해도 통하는 게 많아요. 대신 둘 다 같은 데서 막히니까, 한 명은 브레이크 역할을 맡아 주세요.',
  good: '한쪽이 부족한 걸 다른 쪽이 채워 주는 조합이에요. 같이 있으면 서로 힘이 붙어요.',
  tension: '속도와 온도가 달라서 처음엔 자주 부딪혀요. 다른 걸 틀렸다고 말하지만 않으면 오히려 배울 게 많은 사이예요.',
  neutral: '크게 부딪히지도, 확 끌리지도 않는 무난한 조합이에요. 시간이 쌓일수록 편해져요.',
};
