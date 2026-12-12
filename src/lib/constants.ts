import type { FiveElement, HeavenlyStem, EarthlyBranch } from 'manseryeok';

export type Element = FiveElement; // '목' | '화' | '토' | '금' | '수'
export type Stem = HeavenlyStem;
export type Branch = EarthlyBranch;

export const ELEMENTS: Element[] = ['목', '화', '토', '금', '수'];

export const STEMS: Stem[] = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
export const BRANCHES: Branch[] = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

export const STEM_HANJA: Record<Stem, string> = {
  갑: '甲', 을: '乙', 병: '丙', 정: '丁', 무: '戊', 기: '己', 경: '庚', 신: '辛', 임: '壬', 계: '癸',
};
export const BRANCH_HANJA: Record<Branch, string> = {
  자: '子', 축: '丑', 인: '寅', 묘: '卯', 진: '辰', 사: '巳', 오: '午', 미: '未', 신: '申', 유: '酉', 술: '戌', 해: '亥',
};

export const STEM_ELEMENT: Record<Stem, Element> = {
  갑: '목', 을: '목', 병: '화', 정: '화', 무: '토', 기: '토', 경: '금', 신: '금', 임: '수', 계: '수',
};
export const BRANCH_ELEMENT: Record<Branch, Element> = {
  자: '수', 축: '토', 인: '목', 묘: '목', 진: '토', 사: '화', 오: '화', 미: '토', 신: '금', 유: '금', 술: '토', 해: '수',
};
/** 띠 이름 (UI 표기용) */
export const BRANCH_ANIMAL: Record<Branch, string> = {
  자: '쥐', 축: '소', 인: '호랑이', 묘: '토끼', 진: '용', 사: '뱀', 오: '말', 미: '양', 신: '원숭이', 유: '닭', 술: '개', 해: '돼지',
};

export const ELEMENT_HANJA: Record<Element, string> = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
/** CSS 변수 이름 */
export const ELEMENT_VAR: Record<Element, string> = { 목: 'mok', 화: 'hwa', 토: 'to', 금: 'geum', 수: 'su' };

/** 상생: A가 B를 생함 */
export const GEN: Record<Element, Element> = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' };
/** 상극: A가 B를 극함 */
export const CTRL: Record<Element, Element> = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };

/** 태어난 시간 — 명세 3.1의 2시간 단위 시진. value는 시진 중앙 시각(KST)으로 계산한다. */
export const HOUR_OPTIONS: { value: string; label: string; hour: number; minute: number }[] = [
  { value: 'ja', label: '자시 (23:30 ~ 01:30)', hour: 0, minute: 30 },
  { value: 'chuk', label: '축시 (01:30 ~ 03:30)', hour: 2, minute: 30 },
  { value: 'in', label: '인시 (03:30 ~ 05:30)', hour: 4, minute: 30 },
  { value: 'myo', label: '묘시 (05:30 ~ 07:30)', hour: 6, minute: 30 },
  { value: 'jin', label: '진시 (07:30 ~ 09:30)', hour: 8, minute: 30 },
  { value: 'sa', label: '사시 (09:30 ~ 11:30)', hour: 10, minute: 30 },
  { value: 'o', label: '오시 (11:30 ~ 13:30)', hour: 12, minute: 30 },
  { value: 'mi', label: '미시 (13:30 ~ 15:30)', hour: 14, minute: 30 },
  { value: 'sin', label: '신시 (15:30 ~ 17:30)', hour: 16, minute: 30 },
  { value: 'yu', label: '유시 (17:30 ~ 19:30)', hour: 18, minute: 30 },
  { value: 'sul', label: '술시 (19:30 ~ 21:30)', hour: 20, minute: 30 },
  { value: 'hae', label: '해시 (21:30 ~ 23:30)', hour: 22, minute: 30 },
];

/** 60갑자 순서 */
export const SIXTY: string[] = Array.from({ length: 60 }, (_, i) => STEMS[i % 10] + BRANCHES[i % 12]);
