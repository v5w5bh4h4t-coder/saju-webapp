/**
 * 매칭 모듈 — 명세 3.3. 풀이 텍스트는 saju-data-v2.1.json에 있는 것만 쓴다.
 * 결과 객체는 한 번만 만들고, 모드 전환은 modeA / modeB 필드만 바꿔 읽는다.
 */
import { getTenGod, type TenGod } from 'manseryeok';
import { BRANCH_ELEMENT, ELEMENTS, STEM_ELEMENT, type Element } from './constants';
import { currentDaeun, elementRelation, type DaeunRelation, type SajuResult, type TodayPillar } from './saju';

export type Mode = 'A' | 'B';

export interface ModeAText {
  title: string; personality: string; wealth: string; love: string; career: string;
  caution: string; solution: string; shareLine: string;
}
export interface ModeBText {
  title: string; personality: string; wealth: string; love: string; career: string;
  strength: string; action: string; cheerLine: string; shareLine: string;
}
export interface Keywords { personality: string[]; wealth: string[]; love: string[]; career: string[] }

/** v2.1에서 추가된 일주 필드 */
export interface IljuExtra {
  /** 십이운성 */
  twelveStage: string;
  /** 신강/신약/중화 경향 — 일주만으로 본 경향 */
  strengthTendency: string;
  /** 질문형 카드 한 줄 */
  questionCard: string;
  luckyItem: { item: string; why: string };
  goodAction: { action: string; why: string };
}
export interface IljuEntry extends IljuExtra {
  stem: string; branch: string; stemElement: string; branchElement: string; dayMaster: string;
  keywords: Keywords; modeA: ModeAText; modeB: ModeBText;
}
interface SajuData {
  version: string;
  ilju: Record<string, IljuEntry>;
  fiveElements: Record<Element, { missing: string; weak: string; balanced: string; excess: string }>;
  tenGods: Record<TenGod, { modeA: string; modeB: string }>;
  daeun: Record<DaeunRelation, string>;
  templates: { iljuFallback: { modeA: Record<string, string>; modeB: Record<string, string> } };
  shareCards: Record<'modeA' | 'modeB', { x: string; kakao: string }>;
}
let DATA: SajuData | null = null;
let loading: Promise<SajuData> | null = null;

/** 풀이 데이터(약 270KB, v2.1)는 첫 화면 번들과 분리해 비동기로 불러온다 */
export function loadSajuData(): Promise<SajuData> {
  if (DATA) return Promise.resolve(DATA);
  loading ??= import('../../saju-data-v2.1.json').then((m) => (DATA = m.default as unknown as SajuData));
  return loading;
}
export function isDataReady() { return DATA !== null; }
/** 로드된 데이터. loadSajuData() 완료 전에 부르면 에러 */
export function sajuData(): SajuData {
  if (!DATA) throw new Error('saju-data가 아직 로드되지 않았습니다.');
  return DATA;
}

export interface Reading {
  complete: boolean;
  keywords: Keywords | null;
  modeA: ModeAText;
  modeB: ModeBText;
  /** v2.1 추가 필드 (일주 데이터가 없으면 null) */
  extra: IljuExtra | null;
}

function fill(text: string, r: SajuResult): string {
  return text
    .replace(/\{일주\}/g, r.ilju)
    .replace(/\{일간\}/g, r.dayStem)
    .replace(/\{오행\}/g, r.dayElement)
    .replace(/\{지지오행\}/g, BRANCH_ELEMENT[r.dayBranch])
    .replace(/\{지지\}/g, r.dayBranch);
}

/** 일주 풀이: 있으면 JSON 일주 데이터, 없으면 templates.iljuFallback (치환만, 문장 생성 없음) */
export function matchReading(r: SajuResult): Reading {
  const entry = sajuData().ilju[r.ilju];
  if (entry) {
    const { twelveStage, strengthTendency, questionCard, luckyItem, goodAction } = entry;
    const extra = questionCard ? { twelveStage, strengthTendency, questionCard, luckyItem, goodAction } : null;
    return { complete: true, keywords: entry.keywords, modeA: entry.modeA, modeB: entry.modeB, extra };
  }
  const fb = sajuData().templates.iljuFallback;
  const map = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fill(v, r)]));
  return {
    complete: false,
    keywords: null,
    modeA: map(fb.modeA) as unknown as ModeAText,
    modeB: map(fb.modeB) as unknown as ModeBText,
    extra: null,
  };
}

export type ElementState = 'missing' | 'weak' | 'balanced' | 'excess';
export const elementState = (n: number): ElementState =>
  n === 0 ? 'missing' : n === 1 ? 'weak' : n === 2 ? 'balanced' : 'excess';
export const ELEMENT_STATE_LABEL: Record<ElementState, string> = {
  missing: '부족', weak: '약함', balanced: '적정', excess: '과다',
};

export interface ElementNote { element: Element; state: ElementState; text: string }

/** 명세 4.2: 부족한 오행 최대 2개 + 과다한 오행 최대 1개. 전부 적정이면 빈 배열 */
export function elementNotes(counts: Record<Element, number>): ElementNote[] {
  const missing = ELEMENTS.filter((e) => counts[e] === 0).slice(0, 2);
  const excess = [...ELEMENTS].filter((e) => counts[e] >= 3).sort((a, b) => counts[b] - counts[a]).slice(0, 1);
  return [
    ...missing.map((e) => ({ element: e, state: 'missing' as const, text: sajuData().fiveElements[e].missing })),
    ...excess.map((e) => ({ element: e, state: 'excess' as const, text: sajuData().fiveElements[e].excess })),
  ];
}
export const BALANCED_LINE = '오행이 고르게 퍼져 있어요';

/** 가장 부족한 오행 (질문형 카드용). 0개가 없으면 1개짜리 중 첫 번째 */
export function weakestElement(counts: Record<Element, number>): { element: Element; state: ElementState } {
  const min = Math.min(...ELEMENTS.map((e) => counts[e]));
  const element = ELEMENTS.find((e) => counts[e] === min)!;
  return { element, state: elementState(min) };
}

export function tenGodLine(t: TenGod, mode: Mode): string {
  const line = sajuData().tenGods[t];
  return mode === 'A' ? line.modeA : line.modeB;
}
/** "정인이 강한 편이에요." 같은 머리말을 떼고 본문만 */
export function tenGodBody(t: TenGod, mode: Mode): string {
  return tenGodLine(t, mode).replace(new RegExp(`^${t}[이가] 강(?:합니다|한 편이에요)\\.\\s*`), '');
}

export function daeunReading(r: SajuResult) {
  if (!r.full) return null;
  const { current, next, started } = currentDaeun(r.full);
  const element = STEM_ELEMENT[current.pillar.heavenlyStem];
  const relation = elementRelation(r.dayElement, element);
  return { current, next, started, relation, element, text: sajuData().daeun[relation] };
}

/** 오늘의 운세: 오늘 일진 천간이 내 일간에게 어떤 십신인지 → JSON tenGods 문장 */
export function todayReading(r: SajuResult, today: TodayPillar) {
  const tenGod = getTenGod(r.dayStem, today.stem);
  const relation = elementRelation(r.dayElement, today.stemElement);
  return { tenGod, relation };
}
