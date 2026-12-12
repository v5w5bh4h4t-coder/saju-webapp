/**
 * 오늘의 타로 — tarot-data.json의 메이저 아르카나 22장.
 * 카드와 정방향/역방향은 고르는 순간 무작위로 정한다(뒷면은 모두 같으므로 섞인 덱에서 한 장을 뽑는 것과 같다).
 */
import raw from '../../tarot-data.json';

export interface TarotSide { keywords: string[]; meaning: string; advice: string }
export interface TarotCard {
  id: number;
  numeral: string;
  name: string;
  nameEn: string;
  symbol: string;
  upright: TarotSide;
  reversed: TarotSide;
}
export interface TarotDraw { card: TarotCard; reversed: boolean }

export const TAROT_CARDS: TarotCard[] = (raw as unknown as { cards: TarotCard[] }).cards;

/** 0 이상 1 미만 난수 — 가능하면 crypto를 쓴다 */
export function random(): number {
  const c = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (c?.getRandomValues) {
    const a = new Uint32Array(1);
    c.getRandomValues(a);
    return a[0] / 2 ** 32;
  }
  return Math.random();
}

export function drawCard(rand: () => number = random): TarotDraw {
  const card = TAROT_CARDS[Math.floor(rand() * TAROT_CARDS.length)];
  return { card, reversed: rand() < 0.5 };
}

export const sideOf = (d: TarotDraw): TarotSide => (d.reversed ? d.card.reversed : d.card.upright);
export const orientationLabel = (reversed: boolean) => (reversed ? '역방향' : '정방향');
