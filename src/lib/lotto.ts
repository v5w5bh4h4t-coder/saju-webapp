/**
 * 행운의 로또번호 — 재미용. 일주·오행과 이번 주(월요일 시작) 날짜로 1~45 중 6개를 결정적으로 고른다.
 * 같은 사람은 같은 주에 같은 번호, 주가 바뀌면 번호도 바뀐다. 당첨과는 아무 관계가 없다.
 */
import { ELEMENTS, type Element } from './constants';
import type { SajuResult } from './saju';
import { hash01 } from './score';

/** 하도(河圖) 수: 오행마다 끝자리가 같은 번호 묶음 (목 3·8, 화 2·7, 토 5·0, 금 4·9, 수 1·6) */
const HADO: Record<Element, number[]> = { 목: [3, 8], 화: [2, 7], 토: [5, 0], 금: [4, 9], 수: [1, 6] };

/** 이번 주 월요일 날짜 'YYYY-MM-DD' */
export function weekKeyOf(d: Date): string {
  const day = (d.getDay() + 6) % 7; // 월=0
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day);
  return `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}-${String(m.getDate()).padStart(2, '0')}`;
}

function rng(seed: string) {
  let i = 0;
  return () => hash01(`${seed}#${i++}`);
}

export function luckyNumbers(r: SajuResult, date: Date): { numbers: number[]; week: string; element: Element } {
  const week = weekKeyOf(date);
  const seedBase = r.full ? `${r.full.seedKey}|${r.ilju}` : r.ilju;
  const counts = r.full?.counts;
  const next = rng(`${seedBase}|${week}|lotto`);
  // 첫 번호: 가장 부족한 오행(없으면 일간 오행)의 하도 수 끝자리에서 하나
  const element: Element = counts ? [...ELEMENTS].sort((a, b) => counts[a] - counts[b])[0] : r.dayElement;
  const family = Array.from({ length: 45 }, (_, i) => i + 1).filter((n) => HADO[element].includes(n % 10));
  const picked = new Set<number>([family[Math.floor(next() * family.length)]]);
  while (picked.size < 6) picked.add(1 + Math.floor(next() * 45));
  return { numbers: [...picked].sort((a, b) => a - b), week, element };
}

/** 로또 공 색 구간 (1~10, 11~20, 21~30, 31~40, 41~45) */
export const ballTone = (n: number) => `ball-${Math.min(5, Math.ceil(n / 10))}`;

export const LOTTO_DISCLAIMER = '재미로 보는 행운 번호예요. 당첨을 보장하지 않아요.';
