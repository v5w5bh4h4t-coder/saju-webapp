/**
 * 토정비결 괘 계산 — 브라우저 안에서만 계산하고 생년월일은 저장·전송하지 않는다.
 *
 * 전해 오는 셈법을 따른다. 선천수: 갑·기·자·오 9, 을·경·축·미 8, 병·신·인·신 7, 정·임·묘·유 6, 무·계·진·술 5, 사·해 4
 *  상괘 = (보려는 해의 세는나이 + 그해 태세수) ÷ 8의 나머지 (0이면 8)
 *  중괘 = (그해 내 음력 생월의 날수 30·29 + 그 달의 월건수) ÷ 6의 나머지 (0이면 6)
 *  하괘 = (음력 생일 + 그해 내 음력 생일의 일진수) ÷ 3의 나머지 (0이면 3)
 * 태세수·월건수·일진수는 해당 간지 두 글자의 선천수를 더한 값이다. 윤달생은 평달로 본다.
 */
import { calculateFourPillars, lunarToSolar, solarToLunar } from 'manseryeok';
import { GWAE, HA, JUNG, MONTH_LINES, SANG } from '../content/tojeong';
import { branchRelations } from './branch-relations';
import { BRANCHES, BRANCH_ANIMAL, STEMS, type Branch, type Stem } from './constants';
import type { Mode } from './match';
import type { SajuResult } from './saju';
import { yearPillar } from './yearFortune';

const SEONCHEON: Record<string, number> = {
  갑: 9, 기: 9, 자: 9, 오: 9,
  을: 8, 경: 8, 축: 8, 미: 8,
  병: 7, 신: 7, 인: 7,
  정: 6, 임: 6, 묘: 6, 유: 6,
  무: 5, 계: 5, 진: 5, 술: 5,
  사: 4, 해: 4,
};
// '신'은 천간 辛(8)과 지지 申(7)이 같은 글자라 따로 본다
const stemNum = (s: Stem) => (s === '신' ? 8 : SEONCHEON[s]);
const branchNum = (b: Branch) => (b === '신' ? 7 : SEONCHEON[b]);
const pairNum = (s: Stem, b: Branch) => stemNum(s) + branchNum(b);
const rem = (n: number, m: number) => n % m || m;

/** 음력 그 달이 큰달(30일)인지 */
export function lunarMonthDays(year: number, month: number): 29 | 30 {
  try { lunarToSolar(year, month, 30, false); return 30; } catch { return 29; }
}

/** 음력 m월의 월건(인월=1월). 연간에 따라 인월 천간이 정해진다 */
export function lunarMonthPillar(yearStem: Stem, month: number): { stem: Stem; branch: Branch } {
  const base = ((STEMS.indexOf(yearStem) % 5) * 2 + 2) % 10;
  return { stem: STEMS[(base + month - 1) % 10], branch: BRANCHES[(month + 1) % 12] };
}

export type MonthTone = 'good' | 'normal' | 'careful';
export interface TojeongMonth { month: number; tone: MonthTone; line: string }

export interface Tojeong {
  year: number;
  code: string;
  sang: number; jung: number; ha: number;
  title: string;
  body: string;
  /** 계산 근거 (생년월일은 넣지 않는다) */
  basis: { sang: string; jung: string; ha: string };
  ttiName: string;
  /** 태어난 해(음력)의 지지 — 월별 좋은 달·조심할 달 계산용 */
  birthBranch: Branch;
}

export function computeTojeong(r: SajuResult, year: number): Tojeong {
  if (!r.full) throw new Error('생년월일이 필요해요');
  const s = r.full.solar;
  const lunar = solarToLunar(s.year, s.month, s.day);
  const age = year - lunar.year + 1;
  const yp = yearPillar(year);
  const taese = pairNum(yp.stem, yp.branch);
  const sang = rem(age + taese, 8);

  const days = lunarMonthDays(year, lunar.month);
  const mp = lunarMonthPillar(yp.stem, lunar.month);
  const wolgeon = pairNum(mp.stem, mp.branch);
  const jung = rem(days + wolgeon, 6);

  const day = Math.min(lunar.day, days);
  const sol = lunarToSolar(year, lunar.month, day, false);
  const dp = calculateFourPillars({ year: sol.year, month: sol.month, day: sol.day, hour: 12, minute: 0 }).day;
  const iljin = pairNum(dp.heavenlyStem as Stem, dp.earthlyBranch as Branch);
  const ha = rem(lunar.day + iljin, 3);

  const code = `${sang}${jung}${ha}`;
  const [title, body] = GWAE[code];
  const birthBranch = BRANCHES[(((lunar.year - 4) % 12) + 12) % 12];
  return {
    year, code, sang, jung, ha, title, body,
    basis: {
      sang: `세는나이 ${age} + 태세수 ${taese}(${yp.stem}${yp.branch}) → 8로 나눈 나머지`,
      jung: `음력 생월 날수 ${days} + 월건수 ${wolgeon}(${mp.stem}${mp.branch}) → 6으로 나눈 나머지`,
      ha: `음력 생일 + 일진수 ${iljin}(${dp.heavenlyStem}${dp.earthlyBranch}) → 3으로 나눈 나머지`,
    },
    ttiName: `${BRANCH_ANIMAL[birthBranch]}띠`,
    birthBranch,
  };
}

/** 월별 흐름: 음력 각 달의 지지와 내 띠(태어난 해 지지)의 관계로 좋은 달·조심할 달을 고른다 */
export function tojeongMonths(t: Tojeong, mode: Mode): TojeongMonth[] {
  const birth = t.birthBranch;
  const c = t.sang * 7 + t.jung * 3 + t.ha;
  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const rel = branchRelations(birth, BRANCHES[(month + 1) % 12]);
    const tone: MonthTone = rel.some((k) => k === '육합' || k === '삼합') ? 'good'
      : rel.some((k) => k === '충' || k === '원진') ? 'careful' : 'normal';
    const pool = MONTH_LINES[tone][mode];
    return { month, tone, line: pool[(c + month) % pool.length] };
  });
}

/** 모드별 읽기: 한 해 흐름(상괘) · 마음 쓸 분야(중괘) · 한 해의 마무리(하괘) */
export function tojeongReading(t: Tojeong, mode: Mode) {
  return [
    { label: `한 해 흐름 · 상괘 ${t.sang} ${SANG[t.sang].name}`, text: SANG[t.sang][mode] },
    { label: `마음 쓸 분야 · 중괘 ${t.jung} ${JUNG[t.jung].name}`, text: JUNG[t.jung][mode] },
    { label: `한 해의 마무리 · 하괘 ${t.ha} ${HA[t.ha].name}`, text: HA[t.ha][mode] },
  ];
}
