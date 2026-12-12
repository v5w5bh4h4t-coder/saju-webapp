/**
 * 2027 월별 운세 — 양력 달마다 그 달의 월주(절기 기준)를 잡고,
 * 월간(월주의 천간)이 내 일간에게 어떤 십신인지로 문장 세트를 고른다.
 */
import { getTenGod, type TenGod } from 'manseryeok';
import { MONTH_SEASON, MONTH_TEN_GOD } from '../content/monthly2027';
import type { Stem } from './constants';
import { YEAR } from './newyear';

/**
 * 양력 달 → 그 달 대부분을 차지하는 월주와, 그 월주가 시작되는 절기 날짜(정오 기준).
 * 절기 전 며칠은 앞 달의 월주가 이어진다 (예: 1월 1~5일은 아직 경자월). lib.test.ts가 manseryeok과 대조한다.
 */
export const MONTH_PILLARS_2027: { month: number; pillar: string; startDay: number; term: string }[] = [
  { month: 1, pillar: '신축', startDay: 6, term: '소한' },
  { month: 2, pillar: '임인', startDay: 4, term: '입춘' },
  { month: 3, pillar: '계묘', startDay: 6, term: '경칩' },
  { month: 4, pillar: '갑진', startDay: 5, term: '청명' },
  { month: 5, pillar: '을사', startDay: 6, term: '입하' },
  { month: 6, pillar: '병오', startDay: 6, term: '망종' },
  { month: 7, pillar: '정미', startDay: 8, term: '소서' },
  { month: 8, pillar: '무신', startDay: 8, term: '입추' },
  { month: 9, pillar: '기유', startDay: 8, term: '백로' },
  { month: 10, pillar: '경술', startDay: 9, term: '한로' },
  { month: 11, pillar: '신해', startDay: 8, term: '입동' },
  { month: 12, pillar: '임자', startDay: 8, term: '대설' },
];

export interface MonthFortune {
  month: number;
  pillar: string;
  startDay: number;
  term: string;
  tenGod: TenGod;
  keywords: string[];
  total: string;
  season: string;
  tip: { A: string; B: string };
}

export function monthlyFortune(dayStem: Stem): MonthFortune[] {
  return MONTH_PILLARS_2027.map((m) => {
    const tenGod = getTenGod(dayStem, m.pillar[0] as Stem);
    const t = MONTH_TEN_GOD[tenGod];
    return { ...m, tenGod, keywords: t.keywords, total: t.total, season: MONTH_SEASON[m.month], tip: { A: t.A, B: t.B } };
  });
}

/**
 * 강조할 달: 2027년이면 이번 달, 2026년 12월이면 곧 시작하는 1월.
 * 그 밖의 때에는 강조하지 않는다.
 */
export function highlightMonth(today: Date): { month: number; label: string } | null {
  const y = today.getFullYear(), m = today.getMonth() + 1;
  if (y === YEAR) return { month: m, label: '이번 달' };
  if (y === YEAR - 1 && m === 12) return { month: 1, label: '다음 달' };
  return null;
}
