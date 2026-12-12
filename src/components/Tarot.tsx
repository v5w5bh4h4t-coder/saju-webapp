import { useEffect, useRef, useState } from 'react';
import { drawCard, orientationLabel, sideOf, TAROT_CARDS, type TarotCard, type TarotDraw } from '../lib/tarot';
import { SITE_TAG, sharePageUrl, shareOrCopy } from '../lib/share';
import { useToast } from './ui';

const SLOTS = TAROT_CARDS.length; // 22장
const FLIP_MS = 750;

/** 카드 뒷면 — 먹색 바탕에 양면 로고 */
function CardBack() {
  return (
    <div className="tarot-face flex items-center justify-center rounded-[10px] bg-ink p-[6%] shadow-[0_6px_14px_-8px_rgba(25,31,40,.6)] sm:rounded-xl">
      <div className="flex h-full w-full items-center justify-center rounded-[6px] border border-white/25 sm:rounded-lg">
        <svg viewBox="0 0 32 32" className="w-[46%]" aria-hidden>
          <circle cx="16" cy="16" r="14" fill="var(--color-cheong)" />
          <path d="M16 2a14 14 0 0 0 0 28z" fill="var(--color-ju)" />
        </svg>
      </div>
    </div>
  );
}

/** 카드 앞면. reversed면 그림이 거꾸로 보인다. size='lg'는 결과 카드 */
export function CardFace({ card, reversed, size = 'sm' }: { card: TarotCard; reversed: boolean; size?: 'sm' | 'lg' }) {
  const lg = size === 'lg';
  return (
    <div className={`flex h-full w-full flex-col items-center justify-between border border-line bg-white text-ink ${lg ? 'rounded-2xl p-4' : 'rounded-[10px] p-[8%] sm:rounded-xl'} ${reversed ? 'rotate-180' : ''}`}>
      <span className={`font-bold text-ju-deep ${lg ? 'text-[15px]' : 'text-[10px] sm:text-[12px]'}`}>{card.numeral}</span>
      <span className={`flex aspect-square items-center justify-center rounded-full bg-paper-2 leading-none ${lg ? 'w-[72%] text-[64px]' : 'w-[78%] text-[20px] sm:text-[30px]'}`} aria-hidden>{card.symbol}</span>
      <span className={`text-center leading-tight font-extrabold tracking-[-0.03em] ${lg ? 'text-[20px]' : 'text-[10px] sm:text-[12px]'}`}>{card.name}</span>
    </div>
  );
}

/** /tarot/ 오늘의 타로 — 뒷면 22장 중 한 장을 고르면 뒤집히며 해석이 나온다 */
export function TarotApp() {
  const [pick, setPick] = useState<{ slot: number; draw: TarotDraw } | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  function choose(slot: number) {
    if (pick) return;
    setPick({ slot, draw: drawCard() });
  }

  // 고른 다음 프레임에 뒤집고, 뒤집기가 끝나면 결과를 보여 준다
  useEffect(() => {
    if (!pick) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const raf = requestAnimationFrame(() => setFlipped(true));
    const t = window.setTimeout(() => setShowResult(true), reduce ? 0 : FLIP_MS);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(t); };
  }, [pick]);

  useEffect(() => {
    if (!showResult || !resultRef.current) return;
    resultRef.current.focus({ preventScroll: true });
    resultRef.current.closest('section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [showResult]);

  function reset() {
    setShowResult(false);
    setFlipped(false);
    setPick(null);
    deckRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    deckRef.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
  }

  const draw = pick?.draw;
  const side = draw ? sideOf(draw) : null;
  const shareText = draw && side
    ? `오늘의 타로는 '${draw.card.name}' ${orientationLabel(draw.reversed)}이에요. ${side.keywords.map((k) => `#${k.replace(/\s+/g, '')}`).join(' ')}\n오늘의 조언: ${side.advice}\n너도 한 장 뽑아 봐! #오늘의타로 ${SITE_TAG}`
    : '';

  return (
    <div>
      <div ref={deckRef} className="card !p-4 scroll-mt-[76px] sm:!p-6">
        <p className="m-0 text-[17px] font-bold" aria-live="polite">
          {pick ? (showResult ? '오늘의 카드가 나왔어요.' : '카드를 뒤집는 중이에요…') : '마음속으로 오늘 궁금한 걸 떠올리고, 끌리는 카드 한 장을 골라 주세요.'}
        </p>
        <p className="m-0 mt-1 text-[14px] text-muted">카드 22장은 고를 때마다 새로 섞이고, 정방향과 역방향도 무작위로 정해져요.</p>
        <ul className="m-0 mt-4 grid list-none grid-cols-6 gap-2 p-0 sm:grid-cols-8 md:grid-cols-11 md:gap-3" aria-label="타로 카드 22장">
          {Array.from({ length: SLOTS }, (_, i) => {
            const mine = pick?.slot === i;
            return (
              <li key={i} className="tarot-slot">
                <button type="button" onClick={() => choose(i)} disabled={!!pick && !mine}
                  aria-label={mine && draw ? `고른 카드: ${draw.card.name} ${orientationLabel(draw.reversed)}` : `${i + 1}번째 카드 고르기`}
                  className={`block w-full rounded-[10px] transition sm:rounded-xl ${pick && !mine ? 'opacity-30' : ''} ${!pick ? 'hover:-translate-y-1 focus-visible:-translate-y-1' : ''}`}>
                  <div className={`tarot-inner ${mine && flipped ? 'is-flipped' : ''}`}>
                    <CardBack />
                    <div className="tarot-face tarot-front">
                      {mine && draw && <CardFace card={draw.card} reversed={draw.reversed} />}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {showResult && draw && side && (
        <section className="card mt-5 scroll-mt-[76px]" aria-labelledby="tarot-result-title" id="tarot-result">
          <div className="grid items-start gap-6 sm:grid-cols-[180px_1fr]">
            <div className="mx-auto w-[150px] sm:w-[180px]">
              <div className="aspect-[2/3]"><CardFace card={draw.card} reversed={draw.reversed} size="lg" /></div>
              {draw.reversed && <p className="m-0 mt-2 text-center text-[13px] text-muted">카드가 거꾸로 나왔어요</p>}
            </div>
            <div>
              <p className="kicker m-0">오늘의 카드</p>
              <h2 ref={resultRef} tabIndex={-1} id="tarot-result-title" className="m-0 mt-1 text-[28px] leading-tight font-extrabold tracking-[-0.04em] outline-none">
                {draw.card.name}
                <span className="ml-2 align-middle text-[15px] font-semibold text-muted">{draw.card.nameEn}</span>
              </h2>
              <p className="m-0 mt-2">
                <span className={`tag ${draw.reversed ? 'bg-ju-soft text-ju-deep' : 'bg-paper-2 text-ink'}`}>{orientationLabel(draw.reversed)}</span>
              </p>
              <ul className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0" aria-label="키워드">
                {side.keywords.map((k) => (
                  <li key={k} className="rounded-full border border-line px-3 py-1 text-[15px] font-semibold whitespace-nowrap text-ink-2">#{k}</li>
                ))}
              </ul>
              <h3 className="m-0 mt-5 text-[17px] font-extrabold">해석</h3>
              <p className="m-0 mt-1 text-[16.5px] leading-relaxed">{side.meaning}</p>
              <div className="mt-5 rounded-2xl bg-paper-2 px-5 py-4">
                <h3 className="m-0 text-[15px] font-extrabold">오늘의 조언</h3>
                <p className="m-0 mt-1 text-[16.5px] font-semibold">{side.advice}</p>
              </div>
            </div>
          </div>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <button type="button" className="btn-primary" onClick={reset} id="tarot-again">다시 뽑기</button>
            <button type="button" className="btn-ghost" id="tarot-share"
              onClick={() => shareOrCopy('오늘의 타로', shareText, toast.show, sharePageUrl('tarot/'))}>결과 공유하기</button>
          </div>
        </section>
      )}
      {toast.node}
    </div>
  );
}
