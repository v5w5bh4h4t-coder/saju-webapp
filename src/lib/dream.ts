/**
 * 꿈해몽 사전 — dream-dictionary-data.json의 상징어만 찾는다. 자유 문장을 해석하지 않는다.
 */
import raw from '../../dream-dictionary-data.json';

export interface DreamSymbol {
  keyword: string;
  category: string;
  aliases: string[];
  meaning: string;
  modeA: string;
  modeB: string;
  note?: string;
}
interface DreamData { version: string; disclaimer: string; categories: string[]; symbols: Record<string, DreamSymbol> }

const DATA = raw as unknown as DreamData;
export const DREAM_CATEGORIES: string[] = DATA.categories;
export const DREAM_SYMBOLS: DreamSymbol[] = Object.values(DATA.symbols);
export const DREAM_DISCLAIMER = DATA.disclaimer;

const norm = (s: string) => s.replace(/\s+/g, '').toLowerCase();

/**
 * 키워드 검색: 상징어·별칭에 검색어가 들어 있거나, 검색어 안에 상징어·별칭이 들어 있으면 찾는다.
 * (예: "뱀" → 뱀 / "구렁이" → 뱀 / "돼지꿈" → 돼지). 정확히 맞는 것을 앞에 둔다.
 */
export function searchDreams(query: string, category: string | null = null): DreamSymbol[] {
  const q = norm(query);
  const pool = category ? DREAM_SYMBOLS.filter((s) => s.category === category) : DREAM_SYMBOLS;
  if (!q) return pool;
  const scored: [DreamSymbol, number][] = [];
  for (const s of pool) {
    const names = [s.keyword, ...s.aliases].map(norm);
    let score = 0;
    if (names.includes(q)) score = 3;
    else if (names.some((n) => n.includes(q))) score = 2;
    else if (names.some((n) => n.length >= 1 && q.includes(n) && (n.length >= 2 || q.length <= 3))) score = 1;
    if (score) scored.push([s, score]);
  }
  return scored.sort((a, b) => b[1] - a[1]).map(([s]) => s);
}
