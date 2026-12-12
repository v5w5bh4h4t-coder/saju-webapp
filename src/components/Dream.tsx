import { useMemo, useState } from 'react';
import { DREAM_CATEGORIES, searchDreams, type DreamSymbol } from '../lib/dream';

/** /dream/ 꿈해몽 사전 — 키워드 + 카테고리 칩으로 상징어를 찾는다 (자유 문장 해석 없음) */
export function DreamApp() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const list = useMemo(() => searchDreams(q, cat), [q, cat]);

  return (
    <div>
      <div className="card !p-5">
        <label htmlFor="dream-q" className="text-[15px] font-bold">어떤 꿈을 꿨어요?</label>
        <div className="relative mt-2">
          <input id="dream-q" type="search" className="field pl-12 text-[18px]" placeholder="뱀, 돈, 이빨 빠짐…" autoComplete="off"
            value={q} onChange={(e) => setQ(e.target.value)} />
          <svg className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" width="22" height="22" viewBox="0 0 24 24" aria-hidden>
            <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m16 16 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <p className="m-0 mt-2 text-[13px] text-muted">꿈에 나온 것 하나를 단어로 찾아요. 문장 전체를 풀어 주지는 않아요.</p>
        <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5" role="group" aria-label="카테고리">
          <button type="button" className="chip" aria-pressed={cat === null} onClick={() => setCat(null)}>전체</button>
          {DREAM_CATEGORIES.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)}>{c}</button>
          ))}
        </div>
      </div>

      <p className="m-0 mt-5 mb-3 text-[14px] font-semibold text-muted" aria-live="polite">
        {list.length ? `${list.length}개 상징` : `'${q}'에 맞는 상징어가 아직 없어요. 다른 단어로 찾아보세요.`}
      </p>
      <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
        {list.map((s) => <DreamCard key={s.keyword} s={s} />)}
      </ul>
    </div>
  );
}

export function DreamCard({ s }: { s: DreamSymbol }) {
  return (
    <li className="card !p-5" id={`dream-${s.keyword}`}>
      <div className="flex items-center gap-2">
        <h3 className="m-0 text-[20px] font-extrabold tracking-[-0.03em]">{s.keyword} 꿈</h3>
        <span className="tag bg-paper-2 text-muted">{s.category}</span>
      </div>
      {s.aliases.length > 0 && <p className="m-0 mt-0.5 text-[13px] text-muted">{s.aliases.join(' · ')}</p>}
      <p className="m-0 mt-2 text-[16px]">{s.meaning}</p>
      <dl className="m-0 mt-3 grid gap-2">
        <div className="rounded-2xl bg-ju-soft px-4 py-3">
          <dt className="text-[13px] font-bold text-ju-deep">직설 풀이</dt>
          <dd className="m-0 text-[15.5px]">{s.modeA}</dd>
        </div>
        <div className="rounded-2xl bg-cheong-soft px-4 py-3">
          <dt className="text-[13px] font-bold text-cheong-deep">응원 풀이</dt>
          <dd className="m-0 text-[15.5px]">{s.modeB}</dd>
        </div>
      </dl>
      {s.note && <p className="m-0 mt-2 text-[13.5px] text-muted">{s.note}</p>}
    </li>
  );
}
