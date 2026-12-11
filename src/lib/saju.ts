/**
 * 만세력 계산 모듈 — manseryeok(KASI 정본 기반)을 브라우저에서만 호출한다.
 * 라이브러리 결과(간지·십신·대운수)는 수정하지 않고, 명세 4.2~4.4 규칙으로 파생값만 만든다.
 */
import { calculateFourPillars, lunarToSolar, type TenGod, type LuckPillarInfo } from 'manseryeok';
import {
  BRANCH_ELEMENT, CTRL, ELEMENTS, GEN, HOUR_OPTIONS, SIXTY, STEM_ELEMENT,
  type Branch, type Element, type Stem,
} from './constants';

export type Calendar = 'solar' | 'lunar';
export type Gender = 'male' | 'female' | 'none';

export interface BirthInput {
  year: number;
  month: number;
  day: number;
  calendar: Calendar;
  leap: boolean;
  /** HOUR_OPTIONS.value 또는 'unknown' */
  hour: string;
  gender: Gender;
}

export interface PillarView {
  key: 'year' | 'month' | 'day' | 'hour';
  label: string;
  stem: Stem;
  branch: Branch;
  stemElement: Element;
  branchElement: Element;
  stemTenGod: TenGod | '일간';
  branchTenGod: TenGod;
}

export type DaeunRelation = '생' | '극' | '설기' | '비화' | '동류';

export interface SajuResult {
  ilju: string;
  dayStem: Stem;
  dayBranch: Branch;
  dayElement: Element;
  /** 이 아래는 생년월일로 계산한 경우에만 존재 (?ilju= 진입이면 null) */
  full: FullSaju | null;
}

export interface FullSaju {
  pillars: PillarView[];
  hourKnown: boolean;
  counts: Record<Element, number>;
  countedTotal: number;
  /** 월간·월지 우선, 중복 제거한 강한 십신 최대 2개 */
  topTenGods: TenGod[];
  /** 원국 전체 십신 개수 (점수 근거) */
  tenGodCounts: Partial<Record<TenGod, number>>;
  luck: LuckPillarInfo;
  /** 만 나이 */
  age: number;
  solar: { year: number; month: number; day: number };
  genderSelected: boolean;
  /** 점수 시드용 — 생년월일시 문자열. 화면 밖으로 내보내지 않는다. */
  seedKey: string;
}

export class InputError extends Error {}

/** 명세 4.4: 대운(또는 일진) 천간 오행과 일간 오행의 관계 */
export function elementRelation(dayEl: Element, otherEl: Element): DaeunRelation {
  if (dayEl === otherEl) return '동류';
  if (GEN[otherEl] === dayEl) return '생'; // 상대가 일간을 생함
  if (CTRL[otherEl] === dayEl) return '극'; // 상대가 일간을 극함
  if (GEN[dayEl] === otherEl) return '설기'; // 일간이 상대를 생함
  return '비화'; // 일간이 상대를 극함 (데이터 정의 기준)
}

export function isValidIlju(code: string | null | undefined): code is string {
  return !!code && SIXTY.includes(code);
}

/** ?ilju= 로 들어온 경우: 일주만으로 결과 */
export function iljuOnlyResult(ilju: string): SajuResult {
  const stem = ilju[0] as Stem;
  const branch = ilju[1] as Branch;
  return { ilju, dayStem: stem, dayBranch: branch, dayElement: STEM_ELEMENT[stem], full: null };
}

export function validateInput(input: BirthInput, today = new Date()): void {
  const { year, month, day } = input;
  if (!year || !month || !day) throw new InputError('생년월일을 모두 입력해 주세요. 예: 1992년 10월 24일');
  if (year < 1900) throw new InputError('1900년 이후 날짜만 계산할 수 있습니다.');
  if (year > today.getFullYear()) throw new InputError('미래 날짜는 계산할 수 없습니다. 생년월일을 확인해 주세요.');
  if (month < 1 || month > 12 || day < 1 || day > 31) throw new InputError('월은 1~12, 일은 1~31 사이로 입력해 주세요.');
}

export function calculateSaju(input: BirthInput, today = new Date()): SajuResult {
  validateInput(input, today);
  const isLunar = input.calendar === 'lunar';
  const isLeapMonth = isLunar && input.leap;

  let solar: { year: number; month: number; day: number };
  try {
    solar = isLunar
      ? lunarToSolar(input.year, input.month, input.day, isLeapMonth)
      : { year: input.year, month: input.month, day: input.day };
    if (!isLunar) {
      const d = new Date(input.year, input.month - 1, input.day);
      if (d.getMonth() !== input.month - 1 || d.getDate() !== input.day) throw new Error('invalid');
    }
  } catch {
    throw new InputError(isLunar
      ? '음력 날짜를 확인해 주세요. 그해에 없는 윤달이거나, 없는 날짜일 수 있습니다.'
      : '날짜를 확인해 주세요. 존재하지 않는 날짜입니다.');
  }
  const birth = new Date(solar.year, solar.month - 1, solar.day);
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (birth > todayMidnight) throw new InputError('미래 날짜는 계산할 수 없습니다. 생년월일을 확인해 주세요.');

  const hourOpt = HOUR_OPTIONS.find((h) => h.value === input.hour);
  const hourKnown = !!hourOpt;
  const base = {
    year: input.year, month: input.month, day: input.day,
    // 시간 모름: 시주는 버리고 연·월·일 3주만 쓴다. 정오로 계산해 일주가 바뀌지 않게 한다.
    hour: hourOpt ? hourOpt.hour : 12,
    minute: hourOpt ? hourOpt.minute : 0,
    isLunar, isLeapMonth,
  };

  let r;
  try {
    const first = calculateFourPillars(base);
    // 성별 미선택이면 순행이 되도록 성별을 고른다 (양년→남, 음년→여 = 순행)
    const gender = input.gender !== 'none' ? input.gender : first.yearYinYang.stem === '양' ? 'male' : 'female';
    r = calculateFourPillars({ ...base, gender });
  } catch {
    throw new InputError(isLunar ? '음력 날짜를 확인해 주세요.' : '날짜를 확인해 주세요.');
  }

  const pillars: PillarView[] = (['year', 'month', 'day', 'hour'] as const).map((key) => {
    const p = r[key];
    const el = r[`${key}Element` as const];
    const tg = r.tenGods[key];
    return {
      key,
      label: { year: '연주', month: '월주', day: '일주', hour: '시주' }[key],
      stem: p.heavenlyStem, branch: p.earthlyBranch,
      stemElement: el.stem, branchElement: el.branch,
      stemTenGod: tg.stem, branchTenGod: tg.branch,
    };
  });

  const counted = hourKnown ? pillars : pillars.slice(0, 3);
  const counts = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<Element, number>;
  counted.forEach((p) => { counts[p.stemElement]++; counts[p.branchElement]++; });

  const tenGodCounts: Partial<Record<TenGod, number>> = {};
  counted.forEach((p) => {
    [p.stemTenGod, p.branchTenGod].forEach((t) => {
      if (t !== '일간') tenGodCounts[t] = (tenGodCounts[t] ?? 0) + 1;
    });
  });

  // 명세 4.3: 월간·월지 우선으로 최대 2개
  const tg = r.tenGods;
  const order: (TenGod | '일간')[] = [tg.month.stem, tg.month.branch, tg.year.stem, tg.day.branch, tg.year.branch];
  if (hourKnown) order.push(tg.hour.stem, tg.hour.branch);
  const topTenGods: TenGod[] = [];
  order.forEach((t) => { if (t !== '일간' && !topTenGods.includes(t) && topTenGods.length < 2) topTenGods.push(t); });

  let age = today.getFullYear() - solar.year;
  if (today.getMonth() + 1 < solar.month || (today.getMonth() + 1 === solar.month && today.getDate() < solar.day)) age--;

  const dayStem = r.day.heavenlyStem;
  return {
    ilju: r.dayString,
    dayStem,
    dayBranch: r.day.earthlyBranch,
    dayElement: STEM_ELEMENT[dayStem],
    full: {
      pillars, hourKnown, counts, countedTotal: counted.length * 2,
      topTenGods, tenGodCounts,
      luck: r.luckPillars!,
      age, solar,
      genderSelected: input.gender !== 'none',
      seedKey: `${solar.year}-${solar.month}-${solar.day}|${input.hour}|${input.gender}`,
    },
  };
}

/** 현재 대운 / 다음 대운 */
export function currentDaeun(full: FullSaju) {
  const list = full.luck.pillars;
  let idx = list.findIndex((p) => full.age >= p.age && full.age < p.age + 10);
  const started = idx >= 0;
  if (!started) idx = 0;
  return { current: list[idx], next: list[idx + 1] ?? null, started, index: idx };
}

/** 오늘의 일진 (오늘 날짜의 일주). 날짜만 쓰므로 개인정보와 무관하다. */
export function todayPillar(date = new Date()) {
  const r = calculateFourPillars({
    year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), hour: 12, minute: 0,
  });
  return {
    stem: r.day.heavenlyStem,
    branch: r.day.earthlyBranch,
    code: r.dayString,
    stemElement: STEM_ELEMENT[r.day.heavenlyStem],
    branchElement: BRANCH_ELEMENT[r.day.earthlyBranch],
  };
}
export type TodayPillar = ReturnType<typeof todayPillar>;
