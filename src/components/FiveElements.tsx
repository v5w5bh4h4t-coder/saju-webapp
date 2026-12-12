import { CTRL, ELEMENTS, ELEMENT_HANJA, ELEMENT_VAR, GEN, type Element } from '../lib/constants';
import { BALANCED_LINE, ELEMENT_STATE_LABEL, elementNotes, elementState } from '../lib/match';
import { ElementChip } from './ui';

/** 오행 비율 — 100% 막대 + 오행별 막대 (차트 라이브러리 없이 CSS) */
export function ElementRatio({ counts, total }: { counts: Record<Element, number>; total: number }) {
  const max = Math.max(3, ...ELEMENTS.map((e) => counts[e]));
  return (
    <div>
      <div className="flex h-10 overflow-hidden rounded-2xl border border-line" role="img"
        aria-label={ELEMENTS.map((e) => `${e} ${Math.round((counts[e] / total) * 100)}%`).join(', ')}>
        {ELEMENTS.filter((e) => counts[e] > 0).map((e) => (
          <div key={e} className="flex items-center justify-center text-[14px] font-bold text-white"
            style={{ width: `${(counts[e] / total) * 100}%`, background: `var(--${ELEMENT_VAR[e]})` }}>
            {e}
          </div>
        ))}
      </div>
      <ul className="m-0 mt-4 grid list-none gap-2.5 p-0">
        {ELEMENTS.map((e) => {
          const n = counts[e];
          const st = elementState(n);
          return (
            <li key={e} className="grid grid-cols-[34px_1fr_auto] items-center gap-3">
              <ElementChip el={e} />
              <div className="h-3.5 overflow-hidden rounded-full bg-paper-2">
                <div className="h-full rounded-full" style={{ width: `${(n / max) * 100}%`, background: `var(--${ELEMENT_VAR[e]})`, transition: 'width .6s ease' }} />
              </div>
              <span className={`w-[78px] text-right text-[14px] font-semibold ${st === 'missing' || st === 'excess' ? 'text-ju' : 'text-ink-2'}`}>
                {n}개 · {ELEMENT_STATE_LABEL[st]}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 생·극 오각형 도표 — 바깥 화살표: 상생, 안쪽 별: 상극. 원 크기 = 개수 */
export function ElementPentagon({ counts, dayElement }: { counts: Record<Element, number>; dayElement: Element }) {
  const cx = 160, cy = 158, R = 112;
  const pos = Object.fromEntries(ELEMENTS.map((e, i) => {
    const a = (-90 + i * 72) * (Math.PI / 180);
    return [e, { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }];
  })) as Record<Element, { x: number; y: number }>;
  const rad = (e: Element) => 20 + Math.min(counts[e], 4) * 5;

  const edge = (a: Element, b: Element, kind: 'gen' | 'ctrl') => {
    const p = pos[a], q = pos[b];
    const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const x1 = p.x + ux * (rad(a) + 4), y1 = p.y + uy * (rad(a) + 4);
    const x2 = q.x - ux * (rad(b) + 8), y2 = q.y - uy * (rad(b) + 8);
    return (
      <line key={`${kind}-${a}`} x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={kind === 'gen' ? 'var(--color-cheong)' : 'var(--color-ju)'}
        strokeWidth={kind === 'gen' ? 2.4 : 1.6} strokeDasharray={kind === 'ctrl' ? '5 5' : undefined}
        markerEnd={`url(#arrow-${kind})`} opacity={kind === 'ctrl' ? 0.75 : 1} />
    );
  };

  return (
    <figure className="m-0">
      <svg viewBox="0 0 320 310" className="mx-auto block w-full max-w-[380px]" role="img"
        aria-label={`오행 생극 도표. ${ELEMENTS.map((e) => `${e} ${counts[e]}개`).join(', ')}. 일간 오행은 ${dayElement}.`}>
        <defs>
          <marker id="arrow-gen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--color-cheong)" />
          </marker>
          <marker id="arrow-ctrl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--color-ju)" />
          </marker>
        </defs>
        {ELEMENTS.map((e) => edge(e, CTRL[e], 'ctrl'))}
        {ELEMENTS.map((e) => edge(e, GEN[e], 'gen'))}
        {ELEMENTS.map((e) => {
          const p = pos[e], r = rad(e), mine = e === dayElement, zero = counts[e] === 0;
          return (
            <g key={e}>
              {mine && <circle cx={p.x} cy={p.y} r={r + 6} fill="none" stroke="var(--color-ink)" strokeWidth="2" strokeDasharray="3 3" />}
              <circle cx={p.x} cy={p.y} r={r} fill={zero ? 'var(--color-card)' : `var(--${ELEMENT_VAR[e]})`}
                stroke={`var(--${ELEMENT_VAR[e]})`} strokeWidth="2.5" strokeDasharray={zero ? '4 3' : undefined} />
              <text x={p.x} y={p.y - 2} textAnchor="middle" fontSize="17" fontWeight="800" fill={zero ? `var(--${ELEMENT_VAR[e]})` : '#fffaf0'}
                fontFamily="var(--font-serif)">{e}{ELEMENT_HANJA[e]}</text>
              <text x={p.x} y={p.y + 15} textAnchor="middle" fontSize="12" fontWeight="700" fill={zero ? `var(--${ELEMENT_VAR[e]})` : '#fffaf0'}>
                {counts[e]}개
              </text>
              {mine && (
                <text x={p.x} y={p.y - r - 12} textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--color-ink)">나(일간)</text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px] text-muted">
        <span><b className="text-cheong">━▶</b> 상생 (생해 줌)</span>
        <span><b className="text-ju">- -▶</b> 상극 (눌러 줌)</span>
        <span>점선 원 = 0개</span>
      </figcaption>
    </figure>
  );
}

export function ElementNotes({ counts }: { counts: Record<Element, number> }) {
  const notes = elementNotes(counts);
  if (!notes.length) return <p className="m-0 rounded-2xl bg-cheong-soft px-4 py-3 text-[16px] font-semibold text-cheong-deep">{BALANCED_LINE}.</p>;
  return (
    <ul className="m-0 grid list-none gap-2.5 p-0">
      {notes.map((n) => (
        <li key={n.element + n.state} className="flex gap-3 rounded-2xl bg-paper-2/60 px-4 py-3">
          <ElementChip el={n.element} />
          <p className="m-0 text-[16px]"><b>{ELEMENT_STATE_LABEL[n.state]}</b> · {n.text}</p>
        </li>
      ))}
    </ul>
  );
}
