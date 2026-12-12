import { beforeAll, describe, expect, it } from 'vitest';
import { calculateFourPillars } from 'manseryeok';
import { calculateSaju, iljuOnlyResult, isValidIlju, InputError, todayPillar, elementRelation } from './saju';
import { matchReading, elementNotes, loadSajuData, sajuData } from './match';
import { computeScores, computeTodayScore, iljuBaseScore } from './score';
import { shareTexts } from './share';
import { iljuSlug } from './slugs';
import { highlightMonth, monthlyFortune, MONTH_PILLARS_2027 } from './monthly';
import { MONTH_TEN_GOD } from '../content/monthly2027';
import { SIXTY } from './constants';

const TODAY = new Date(2026, 11, 11);
const SITE = 'https://saju.example/';
beforeAll(async () => { await loadSajuData(); });

describe('calculateSaju', () => {
  it('양력 + 시간: manseryeok 결과와 일치', () => {
    const r = calculateSaju({ year: 1992, month: 10, day: 24, calendar: 'solar', leap: false, hour: 'myo', gender: 'male' }, TODAY);
    const ref = calculateFourPillars({ year: 1992, month: 10, day: 24, hour: 6, minute: 30, gender: 'male' });
    expect(r.ilju).toBe(ref.dayString);
    expect(r.full!.pillars.map((p) => p.stem + p.branch)).toEqual([ref.yearString, ref.monthString, ref.dayString, ref.hourString]);
    expect(r.full!.countedTotal).toBe(8);
    expect(r.full!.luck.startAge).toBe(ref.luckPillars!.startAge);
  });
  it('음력 입력 = 같은 양력 날짜', () => {
    const a = calculateSaju({ year: 1992, month: 9, day: 29, calendar: 'lunar', leap: false, hour: 'unknown', gender: 'none' }, TODAY);
    const b = calculateSaju({ year: 1992, month: 10, day: 24, calendar: 'solar', leap: false, hour: 'unknown', gender: 'none' }, TODAY);
    expect(a.ilju).toBe(b.ilju);
    expect(a.full!.solar).toEqual({ year: 1992, month: 10, day: 24 });
    expect(a.full!.countedTotal).toBe(6);
    expect(a.full!.luck.forward).toBe(true); // 성별 미선택 → 순행
  });
  it('윤달 입력', () => {
    const r = calculateSaju({ year: 2020, month: 4, day: 1, calendar: 'lunar', leap: true, hour: 'unknown', gender: 'female' }, TODAY);
    expect(r.full!.solar).toEqual({ year: 2020, month: 5, day: 23 });
    const ref = calculateFourPillars({ year: 2020, month: 5, day: 23, hour: 12, minute: 0 });
    expect(r.ilju).toBe(ref.dayString);
  });
  it('없는 윤달 / 미래 / 1900 이전은 에러', () => {
    expect(() => calculateSaju({ year: 2021, month: 4, day: 1, calendar: 'lunar', leap: true, hour: 'unknown', gender: 'none' }, TODAY)).toThrow(InputError);
    expect(() => calculateSaju({ year: 2027, month: 1, day: 1, calendar: 'solar', leap: false, hour: 'unknown', gender: 'none' }, TODAY)).toThrow(InputError);
    expect(() => calculateSaju({ year: 1899, month: 1, day: 1, calendar: 'solar', leap: false, hour: 'unknown', gender: 'none' }, TODAY)).toThrow(InputError);
    expect(() => calculateSaju({ year: 2023, month: 2, day: 30, calendar: 'solar', leap: false, hour: 'unknown', gender: 'none' }, TODAY)).toThrow(InputError);
  });
});

describe('matching & data', () => {
  it('60일주 모두 modeA/modeB 쌍이 있다', () => {
    for (const code of SIXTY) {
      const rd = matchReading(iljuOnlyResult(code));
      expect(rd.complete).toBe(true);
      expect(rd.modeA.title && rd.modeB.title).toBeTruthy();
    }
  });
  it('fallback은 템플릿 치환만 한다', () => {
    const saved = sajuData().ilju['갑인'];
    delete sajuData().ilju['갑인'];
    const rd = matchReading(iljuOnlyResult('갑인'));
    sajuData().ilju['갑인'] = saved;
    expect(rd.complete).toBe(false);
    expect(rd.modeA.personality).not.toMatch(/\{/);
    expect(rd.modeA.personality).toContain('갑');
  });
  it('오행 노트: 부족 최대 2 + 과다 최대 1', () => {
    const n = elementNotes({ 목: 0, 화: 0, 토: 0, 금: 4, 수: 4 });
    expect(n.filter((x) => x.state === 'missing').length).toBe(2);
    expect(n.filter((x) => x.state === 'excess').length).toBe(1);
    expect(elementNotes({ 목: 2, 화: 2, 토: 1, 금: 2, 수: 1 })).toEqual([]);
  });
  it('관계 5가지', () => {
    expect(elementRelation('목', '수')).toBe('생');
    expect(elementRelation('목', '금')).toBe('극');
    expect(elementRelation('목', '화')).toBe('설기');
    expect(elementRelation('목', '토')).toBe('비화');
    expect(elementRelation('목', '목')).toBe('동류');
  });
});

describe('scores', () => {
  it('결정적이고 60~99', () => {
    const input = { year: 1988, month: 3, day: 5, calendar: 'solar' as const, leap: false, hour: 'o', gender: 'female' as const };
    const a = computeScores(calculateSaju(input, TODAY))!;
    const b = computeScores(calculateSaju(input, TODAY))!;
    expect(a).toEqual(b);
    for (let y = 1950; y < 2020; y += 3) {
      const s = computeScores(calculateSaju({ ...input, year: y, month: (y % 12) + 1 }, TODAY))!;
      s.forEach((x) => { expect(x.value).toBeGreaterThanOrEqual(60); expect(x.value).toBeLessThanOrEqual(99); });
    }
  });
  it('오늘 점수: 날짜별 결정적', () => {
    const r = calculateSaju({ year: 1990, month: 1, day: 1, calendar: 'solar', leap: false, hour: 'unknown', gender: 'none' }, TODAY);
    const t = todayPillar(TODAY);
    expect(computeTodayScore(r, t, '2026-12-11')).toEqual(computeTodayScore(r, t, '2026-12-11'));
    expect(computeScores(iljuOnlyResult('갑자'))).toBeNull();
    for (const code of SIXTY) {
      const v = iljuBaseScore(code).value;
      expect(v).toBe(iljuBaseScore(code).value);
      expect(v).toBeGreaterThanOrEqual(60);
      expect(v).toBeLessThanOrEqual(99);
    }
  });
});

describe('share', () => {
  it('X 공유 문장 120자 이내, 머리말 중복 없음', () => {
    for (const code of SIXTY) {
      const r = iljuOnlyResult(code);
      const rd = matchReading(r);
      for (const mode of ['A', 'B'] as const) {
        const s = shareTexts(r, rd, mode, SITE);
        expect(s.x.length, `${code}/${mode}: ${s.x}`).toBeLessThanOrEqual(120);
        expect(s.x.match(/내 일주는/g)!.length).toBe(1);
        const link = `${SITE}s/${iljuSlug(code)}/${mode === 'B' ? 'cheer/' : ''}`;
        expect(s.url).toBe(link);
        expect(s.kakao).toContain(link);
        expect(s.kakao).not.toContain('?ilju=');
        expect(s.x + s.kakao).not.toContain('팩폭');
      }
    }
  });
  it('공유 예시 포맷', () => {
    const r = iljuOnlyResult('갑자');
    expect(shareTexts(r, matchReading(r), 'A', SITE).x)
      .toBe('내 일주는 갑자(갑목). 큰 나무는 혼자 자라지 않는다. 뿌리부터 챙겨라. #무료사주 #양면사주 #갑자사주');
  });
  it('isValidIlju', () => {
    expect(isValidIlju('갑자')).toBe(true);
    expect(isValidIlju('갑축')).toBe(false);
  });
});

describe('2027 월별 운세', () => {
  it('월주·절기 시작일이 만세력과 같다', () => {
    for (const m of MONTH_PILLARS_2027) {
      const at = (day: number) => calculateFourPillars({ year: 2027, month: m.month, day, hour: 12, minute: 0 }).monthString;
      expect(at(20), `${m.month}월`).toBe(m.pillar);
      expect(at(m.startDay), `${m.month}월 ${m.startDay}일`).toBe(m.pillar);
      expect(at(m.startDay - 1), `${m.month}월 ${m.startDay - 1}일`).not.toBe(m.pillar);
    }
  });
  it('십신 10가지 문장 세트와 일간별 12달', () => {
    expect(Object.keys(MONTH_TEN_GOD)).toHaveLength(10);
    for (const t of Object.values(MONTH_TEN_GOD)) {
      expect(t.keywords.length).toBeGreaterThanOrEqual(2);
      expect(t.keywords.length).toBeLessThanOrEqual(3);
      expect(t.total).toMatch(/요\.$/);
    }
    for (const stem of ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'] as const) {
      const ms = monthlyFortune(stem);
      expect(ms).toHaveLength(12);
      for (const m of ms) expect(MONTH_TEN_GOD[m.tenGod], `${stem} ${m.month}월 ${m.tenGod}`).toBeDefined();
    }
    // 갑목 일간: 1월 신금 = 정관, 7월 정화 = 상관
    const gap = monthlyFortune('갑');
    expect(gap[0].tenGod).toBe('정관');
    expect(gap[6].tenGod).toBe('상관');
  });
  it('강조할 달', () => {
    expect(highlightMonth(new Date(2027, 4, 10))).toEqual({ month: 5, label: '이번 달' });
    expect(highlightMonth(new Date(2026, 11, 12))).toEqual({ month: 1, label: '다음 달' });
    expect(highlightMonth(new Date(2026, 5, 1))).toBeNull();
    expect(highlightMonth(new Date(2028, 0, 1))).toBeNull();
  });
});
