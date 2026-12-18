import type { TenGod } from 'manseryeok';
import { F1 } from './f1';
import { F2 } from './f2';
import { F3 } from './f3';
import { F4 } from './f4';
import { F5 } from './f5';
import type { YearFieldPair } from './types';

export type { YearFieldKey, YearFieldPair, YearFieldSet, YearFieldText } from './types';

/** 올해 분야별 운세 — 세운 십신 × 모드 × 분야 다섯 */
export const YEAR_FIELDS: Record<TenGod, YearFieldPair> = { ...F1, ...F2, ...F3, ...F4, ...F5 };
