/**
 * 올해 분야별 운세 — 그해 세운 천간이 내 일간에게 어떤 십신인지로 고른다. 양면사주가 직접 쓴 문장.
 * 분야마다 지금 흐름(2) · 구체적인 장면(4, 계절·상하반기) · 조심할 점(2) · 실천 팁(2) = 10문장 안팎.
 * 정통 직설(A)은 단호하고 솔직하게, 내편 응원(B)은 따뜻하게 따로 썼다.
 */
import type { DailyDetail, DailyDetailKey } from '../dailyDetail';

export type YearFieldKey = DailyDetailKey;
export type YearFieldText = DailyDetail;
export type YearFieldSet = Record<YearFieldKey, YearFieldText>;
export type YearFieldPair = { A: YearFieldSet; B: YearFieldSet };
