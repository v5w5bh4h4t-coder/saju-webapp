import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ADSENSE_CLIENT, adSlotId, type AdSlotName } from '../config';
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
    <header className="mb-5" id={id}>
      {kicker && <p className="kicker m-0">{kicker}</p>}
      <h2 className="m-0 mt-1 text-[24px] leading-snug font-extrabold tracking-[-0.03em] sm:text-[28px]">{title}</h2>
      {desc && <p className="m-0 mt-1.5 text-[15px] text-muted">{desc}</p>}
    </header>
  );
}

/**
 * 광고 슬롯 — 명세 6.3. AdSense 스크립트는 <head>에 한 번만 있다.
 * site.config.json에서 ADS_ENABLED=true이고 AD_SLOTS에 광고 단위 ID가 있으면 그 자리에 광고를 넣고, 아니면 아무것도 그리지 않는다
 * (빈 상자·여백도 남기지 않는다). 수동 슬롯 5개뿐이고 자동 광고는 쓰지 않는다. 문구는 '광고' 표시만.
 * 광고가 채워지지 않으면(unfilled) CSS로 접는다. 개발 중 자리 확인: ?adpreview
 */
/** ?adpreview 로 자리를 확인할 때만 쓰는 대략적인 높이 */
const SLOT_PREVIEW_SIZE: Record<AdSlotName, string> = {
  homeTop: 'min-h-[100px] md:min-h-[90px]', resultMiddle: 'min-h-[250px]', resultBottom: 'min-h-[100px] md:min-h-[90px]',
  columnMiddle: 'min-h-[250px]', bottom: 'min-h-[100px]',
};

export function AdSlot({ slot, label, isStatic = false }: { slot: AdSlotName; label: string; isStatic?: boolean }) {
  const id = adSlotId(slot);
  const preview = typeof location !== 'undefined' && new URLSearchParams(location.search).has('adpreview');
  const pushed = useRef(false);
  useEffect(() => {
    if (!id || pushed.current) return;
    pushed.current = true;
    try { ((window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle ||= []).push({}); } catch { /* 광고 차단 등 */ }
  }, [id]);

  if (!id) {
    if (!preview) return null;
    const size = SLOT_PREVIEW_SIZE[slot];
    return (
      <aside className="ad-slot my-6" aria-label="광고">
        <div className="mb-1 text-center text-[12px] font-semibold tracking-widest text-muted">광고</div>
        <div className={`flex items-center justify-center rounded-2xl border-[1.5px] border-dashed border-line bg-paper-2 text-[13px] text-muted ${size}`}>{label}</div>
      </aside>
    );
  }
  return (
    <aside className="ad-slot my-6" aria-label="광고">
      <div className="mb-1 text-center text-[12px] font-semibold tracking-widest text-muted">광고</div>
      <ins className="adsbygoogle" style={{ display: 'block' }} data-ad-client={ADSENSE_CLIENT} data-ad-slot={id}
        data-ad-format={slot === 'resultMiddle' || slot === 'columnMiddle' ? 'rectangle' : 'auto'} data-full-width-responsive="true" />
      {isStatic && <script dangerouslySetInnerHTML={{ __html: '(adsbygoogle=window.adsbygoogle||[]).push({});' }} />}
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
      className={`pointer-events-none fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-50 md:bottom-6 flex justify-center px-4 transition-all ${msg ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}
    >
      <div className="rounded-2xl bg-ink px-5 py-3 text-[15px] font-semibold text-white shadow-lg">{msg}</div>
    </div>
  );
  return { show, node };
}
