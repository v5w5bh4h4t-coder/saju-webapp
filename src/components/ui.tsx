import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ELEMENT_VAR, type Element } from '../lib/constants';

export function ElementChip({ el, size = 'md' }: { el: Element; size?: 'md' | 'lg' }) {
  return (
    <span
      className={`el-chip ${size === 'lg' ? 'h-9 min-w-9 text-[16px]' : ''}`}
      style={{ background: `var(--${ELEMENT_VAR[el]})` }}
      aria-label={`${el} 기운`}
    >
      {el}
    </span>
  );
}

export function SectionHead({ kicker, title, desc, id }: { kicker?: string; title: string; desc?: ReactNode; id?: string }) {
  return (
    <header className="mb-4" id={id}>
      {kicker && <p className="kicker m-0">{kicker}</p>}
      <h2 className="h-serif m-0 mt-1 text-[24px] leading-snug font-black sm:text-[28px]">{title}</h2>
      {desc && <p className="m-0 mt-1.5 text-[15px] text-muted">{desc}</p>}
    </header>
  );
}

/**
 * 광고 슬롯 — 명세 6.3. AdSense 코드는 2단계에서 넣는다.
 * 광고가 없으면 display:none (빈 박스를 남기지 않음). 개발 중에는 ?adpreview 로 자리 확인.
 */
export function AdSlot({ slot, label }: { slot: 'top' | 'middle' | 'bottom'; label: string }) {
  const preview = typeof location !== 'undefined' && new URLSearchParams(location.search).has('adpreview');
  const size = { top: 'min-h-[100px] md:min-h-[90px]', middle: 'min-h-[250px]', bottom: 'min-h-[100px]' }[slot];
  return (
    <aside
      className={`ad-slot my-6 ${preview ? '' : 'hidden'}`}
      data-ad-slot=""
      data-slot-name={slot}
      aria-label="광고"
    >
      <div className="mb-1 text-center text-[12px] font-semibold tracking-widest text-muted">광고</div>
      <div className={`flex items-center justify-center rounded-2xl border-[1.5px] border-dashed border-line bg-paper-2/50 text-[13px] text-muted ${size}`}>
        {label}
      </div>
    </aside>
  );
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = useCallback((m: string) => {
    setMsg(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(null), 2600);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const node = (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 bottom-[calc(20px+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 transition-all ${msg ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}
    >
      <div className="rounded-2xl bg-ink px-5 py-3 text-[15px] font-semibold text-paper shadow-lg">{msg}</div>
    </div>
  );
  return { show, node };
}
