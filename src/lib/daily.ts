/**
 * 오늘의 운세 문장 — daily-fortune-data.json.
 * 오늘 일진의 천간이 내 일간에게 어떤 십신인지로 bySipsin 항목을 고른다.
 */
import data from '../../daily-fortune-data.json';
import { todayReading } from './match';
import type { SajuResult, TodayPillar } from './saju';

export interface DailyFortune {
  headline: string;
  total: string;
  love: string;
  wealth: string;
  work: string;
  study: string;
  health: string;
}

/** 분야별 카드 순서와 제목 (총운은 따로 크게 보여 준다) */
export const DAILY_SECTIONS = [
  ['love', '애정운'],
  ['wealth', '재물운'],
  ['work', '직장운'],
  ['study', '학업·시험운'],
  ['health', '건강운'],
] as const satisfies readonly (readonly [keyof DailyFortune, string])[];

const BY_SIPSIN = data.bySipsin as Record<string, DailyFortune>;

export function dailyFortuneOf(tenGod: string): DailyFortune | null {
  return BY_SIPSIN[tenGod] ?? null;
}

/** 내 일간 × 오늘 일진 천간 → 십신 → 오늘의 운세 */
export function todayFortune(r: SajuResult, today: TodayPillar) {
  const { tenGod } = todayReading(r, today);
  const fortune = dailyFortuneOf(tenGod);
  return fortune ? { tenGod, fortune } : null;
}
