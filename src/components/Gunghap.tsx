import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MODE_NAME, SITE_URL } from '../config';
import { computeGunghap, gunghapLine, type GunghapResult } from '../lib/gunghap';
import { BRANCHES, type Branch } from '../lib/constants';
import { ttiGunghap, ttiMatches, ttiName } from '../lib/ttiGunghap';
import type { Mode } from '../lib/match';
import { calculateSaju, InputError, type Calendar, type SajuResult } from '../lib/saju';
import { SITE_TAG, sharePageUrl, shareOrCopy, shareWithCard, xIntentUrl } from '../lib/share';
import { canvasToBlob, drawGunghapCard, loadGunghapCardFonts, loadMascotImage, type GunghapCardData } from '../lib/scorecard';
import { iljuSlug } from '../lib/slugs';
import { mascotSrc } from './Mascot';
import { ScoreDial } from './TodayHero';
import { useToast } from './ui';

interface Person { y: string; m: string; d: string; cal: Calendar }
const EMPTY: Person = { y: '', m: '', d: '', cal: 'solar' };
const digits = (v: string, n: number) => v.replace(/\D/g, '').slice(0, n);

function PersonFields({ label, p, set, id }: { label: string; p: Person; set: (p: Person) => void; id: string }) {
  const num = 'field text-center text-[18px] font-bold tabular-nums';
  return (
    <fieldset className="m-0 grid gap-2 border-0 p-0">
      <legend className="mb-2 p-0 text-[16px] font-bold">{label}</legend>
      <div className="seg" role="group" aria-label={`${label} 양력·음력`}>
        <button type="button" aria-pressed={p.cal === 'solar'} onClick={() => set({ ...p, cal: 'solar' })}>양력</button>
        <button type="button" aria-pressed={p.cal === 'lunar'} onClick={() => set({ ...p, cal: 'lunar' })}>음력</button>
      </div>
      <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2">
        <label><span className="sr-only">{label} 태어난 연도</span>
          <input id={`${id}-y`} className={num} inputMode="numeric" autoComplete="off" placeholder="1995 년" value={p.y} onChange={(e) => set({ ...p, y: digits(e.target.value, 4) })} /></label>
        <label><span className="sr-only">{label} 태어난 월</span>
          <input className={num} inputMode="numeric" autoComplete="off" placeholder="월" value={p.m} onChange={(e) => set({ ...p, m: digits(e.target.value, 2) })} /></label>
        <label><span className="sr-only">{label} 태어난 일</span>
          <input className={num} inputMode="numeric" autoComplete="off" placeholder="일" value={p.d} onChange={(e) => set({ ...p, d: digits(e.target.value, 2) })} /></label>
      </div>
    </fieldset>
  );
}

/** 궁합 점수 카드 (1080×1080) — 사주 점수 카드와 같은 방식으로 저장·공유 */
const CARD_SITE = SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');

/** 궁합 카드 (일주 궁합·띠 궁합 공용). note: 카드 아래 안내 */
function GunghapCard({ data, fileName, ariaLabel, note, toast, shareText, pageUrl, idPrefix = 'gh' }: {
  data: GunghapCardData; fileName: string; ariaLabel: string; note: string;
  toast: (m: string) => void; shareText: string; pageUrl: string; idPrefix?: string;
}) {
  const mode = data.mode;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /** 다 그린 카드를 PNG 파일로 미리 만들어 둔다 — 공유창은 버튼을 누른 그 순간에 열어야 해서 */
  const fileRef = useRef<File | null>(null);
  const [busy, setBusy] = useState(false);
  const key = JSON.stringify(data);

  useEffect(() => {
    let alive = true;
    const c = canvasRef.current;
    if (!c) return;
    fileRef.current = null;
    drawGunghapCard(c, data);
    Promise.all([loadGunghapCardFonts(data), loadMascotImage(mascotSrc(mode))]).then(async ([, img]) => {
      if (!alive) return;
      drawGunghapCard(c, data, img);
      const blob = await canvasToBlob(c);
      if (alive && blob) fileRef.current = new File([blob], fileName, { type: 'image/png' });
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  async function saveImage() {
    const c = canvasRef.current;
    if (!c || busy) return;
    setBusy(true);
    try {
      const [, img] = await Promise.all([loadGunghapCardFonts(data), loadMascotImage(mascotSrc(mode))]);
      drawGunghapCard(c, data, img);
      const blob = await canvasToBlob(c);
      if (!blob) throw new Error('blob');
      const file = new File([blob], fileName, { type: 'image/png' });
      const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
      if (touch && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: '우리 궁합 점수 카드' });
          return;
        } catch (e) {
          if ((e as DOMException)?.name === 'AbortError') return;
        }
      }
      const url = URL.createObjectURL(blob);
      const el = document.createElement('a');
      el.href = url;
      el.download = fileName;
      document.body.appendChild(el);
      el.click();
      el.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('카드 이미지를 저장했어요.');
    } catch {
      toast('이미지를 만들지 못했어요. 카드를 길게 눌러 저장해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  async function shareCard() {
    let file = fileRef.current;
    if (!file && canvasRef.current) {
      const blob = await canvasToBlob(canvasRef.current);
      file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
    }
    await shareWithCard({ file, title: '우리 궁합', text: shareText, url: pageUrl, toast });
  }

  return (
    <div className="mt-5" id={`${idPrefix}-card`}>
      <canvas ref={canvasRef} width={1080} height={1080} role="img"
        aria-label={ariaLabel}
        className="mx-auto block aspect-square w-full max-w-[420px] rounded-[20px] border border-line" />
      <button type="button" onClick={saveImage} disabled={busy}
        className={`btn mt-3 w-full text-white disabled:opacity-60 ${mode === 'A' ? 'bg-ju-deep' : 'bg-cheong-deep'}`}>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {busy ? '만드는 중…' : '궁합 카드 이미지 저장'}
      </button>
      <button type="button" onClick={shareCard} className="btn-ghost mt-2 w-full" id={`${idPrefix}-share-with-card`}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden><path d="M12 15V4m0 0L7.5 8.5M12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        카드와 함께 공유
      </button>
      <p className="m-0 mt-2 text-[13px] text-muted">{note}</p>
    </div>
  );
}

function toResult(p: Person): SajuResult {
  if (!/^\d{4}$/.test(p.y) || !p.m || !p.d) throw new InputError('두 사람의 생년월일을 모두 넣어 주세요.');
  return calculateSaju({ year: Number(p.y), month: Number(p.m), day: Number(p.d), calendar: p.cal, leap: false, hour: 'unknown', gender: 'none' });
}

/** /gunghap/ 계산기 — 브라우저에서만 계산하고, 두 사람의 생년월일은 저장·전송하지 않는다 */
export function GunghapApp() {
  const [me, setMe] = useState<Person>(EMPTY);
  const [you, setYou] = useState<Person>(EMPTY);
  const [mode, setMode] = useState<Mode>('A');
  const [out, setOut] = useState<{ a: SajuResult; b: SajuResult; g: GunghapResult } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const a = toResult(me), b = toResult(you);
      setOut({ a, b, g: computeGunghap(a, b) });
      requestAnimationFrame(() => document.getElementById('gh-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (err) {
      setError(err instanceof InputError ? err.message : '날짜를 확인해 주세요.');
    }
  }

  const pageUrl = sharePageUrl('gunghap/');
  const shareText = out ? `우리 궁합 ${out.g.score}점이야 💞 (${out.a.ilju}일주 × ${out.b.ilju}일주) 너도 무료로 봐 봐! #궁합 ${SITE_TAG}` : '';

  return (
    <>
      <form onSubmit={submit} noValidate className="card grid gap-6">
        <div>
          <p className="m-0 mb-2 text-[15px] font-bold">말투</p>
          <div className="seg" role="group" aria-label="풀이 말투">
            {(['A', 'B'] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{MODE_NAME[m]}</button>
            ))}
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 md:gap-8">
          <PersonFields id="gh-me" label="나" p={me} set={setMe} />
          <PersonFields id="gh-you" label="상대" p={you} set={setYou} />
        </div>
        {error && <p role="alert" className="m-0 rounded-2xl bg-ju-soft px-4 py-3 text-[15px] font-semibold text-ju-deep">{error}</p>}
        <button type="submit" className="btn-primary w-full text-[18px]">궁합 점수 보기</button>
        <p className="m-0 -mt-2 text-center text-[13px] text-muted">두 사람의 생년월일은 이 브라우저 안에서만 계산하고 저장하지 않아요.</p>
      </form>

      {out && (
        <section id="gh-result" aria-labelledby="gh-result-title" className="rise card mt-4 text-center">
          <p className="m-0 text-[15px] font-semibold text-muted">{out.a.ilju}일주 × {out.b.ilju}일주</p>
          <h2 id="gh-result-title" className="m-0 mt-1 text-[26px] font-extrabold tracking-[-0.03em]">우리 궁합 {out.g.score}점</h2>
          <div className="mt-4"><ScoreDial value={out.g.score} label="궁합" color={mode === 'A' ? 'var(--color-ju)' : 'var(--color-cheong)'} /></div>
          <p className={`m-0 mt-5 rounded-2xl p-5 text-left text-[17px] leading-relaxed font-semibold ${mode === 'A' ? 'bg-ju-soft' : 'bg-cheong-soft'}`}>
            {gunghapLine(out.g, mode)}
          </p>
          <ul className="m-0 mt-4 flex list-none flex-wrap justify-center gap-1.5 p-0">
            {out.g.basis.map((b) => <li key={b} className="tag bg-paper-2 text-ink-2">{b}</li>)}
          </ul>
          <p className="m-0 mt-3 text-[13px] text-muted">일간·일지 관계와 오행 보완으로 계산한 참고용 점수예요. 같은 두 사람이면 언제나 같은 점수가 나와요.</p>
          <GunghapCard
            data={{ mode, modeName: MODE_NAME[mode], a: out.a.ilju, b: out.b.ilju, score: out.g.score, line: gunghapLine(out.g, mode), basis: out.g.basis, site: CARD_SITE }}
            fileName={`yangmyeonsaju-gunghap-${iljuSlug(out.a.ilju)}-${iljuSlug(out.b.ilju)}-${mode === 'A' ? 'direct' : 'cheer'}.png`}
            ariaLabel={`궁합 카드: ${out.a.ilju}일주 × ${out.b.ilju}일주, ${out.g.score}점`}
            note="카드에는 두 사람의 일주와 점수만 들어가고 생년월일은 들어가지 않아요."
            toast={toast.show} shareText={shareText} pageUrl={pageUrl} />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <a className="btn bg-ink text-white" href={xIntentUrl(shareText, pageUrl)} target="_blank" rel="noopener noreferrer">X 공유</a>
            <button type="button" className="btn bg-[#fee500] text-[#191919]" onClick={() => shareOrCopy('우리 궁합', shareText, toast.show, pageUrl)}>카톡 공유</button>
          </div>
          <button type="button" className="mt-3 text-[15px] font-semibold text-muted underline-offset-4 hover:underline"
            onClick={() => setMode(mode === 'A' ? 'B' : 'A')}>
            {MODE_NAME[mode === 'A' ? 'B' : 'A']} 말투로 다시 읽기
          </button>
        </section>
      )}
      <TtiGunghap toast={toast.show} />
      {toast.node}
    </>
  );
}

/** 띠별 궁합 — 내 띠와 상대 띠를 고르면 바로 점수와 풀이가 나온다 (생년월일은 받지 않는다) */
function TtiGunghap({ toast }: { toast: (m: string) => void }) {
  const [me, setMe] = useState<Branch | null>(null);
  const [you, setYou] = useState<Branch | null>(null);
  const [mode, setMode] = useState<Mode>('A');
  const res = me && you ? ttiGunghap(me, you, mode) : null;
  const picks = me ? ttiMatches(me) : null;
  const color = mode === 'A' ? 'var(--color-ju)' : 'var(--color-cheong)';
  const pageUrl = `${sharePageUrl('gunghap/')}#tti`;
  const shareText = res && me && you ? `${ttiName(me)} × ${ttiName(you)} 궁합 ${res.score}점이래 🐾 너는 무슨 띠랑 잘 맞아? #띠궁합 ${SITE_TAG}` : '';

  function pickYou(b: Branch) {
    setYou(b);
    requestAnimationFrame(() => document.getElementById('tti-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  const grid = (label: string, value: Branch | null, set: (b: Branch) => void, name: string) => (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 p-0 text-[16px] font-bold">{label}</legend>
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6" role="group" aria-label={label}>
        {BRANCHES.map((b) => (
          <button key={b} type="button" data-tti={`${name}-${b}`} aria-pressed={value === b} onClick={() => set(b)}
            className="chip justify-center !px-0.5 !text-[14px] min-[360px]:!text-[15px]">{ttiName(b)}</button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <section id="tti" aria-labelledby="tti-title" className="card mt-6 scroll-mt-4">
      <p className="kicker m-0">띠별 궁합 · 무료</p>
      <h2 id="tti-title" className="m-0 mt-1 text-[24px] font-extrabold tracking-[-0.03em]">띠로 보는 우리 궁합</h2>
      <p className="m-0 mt-2 text-[16px] text-ink-2">생년월일 없이 띠만 골라도 돼요. 태어난 해의 띠(연지)끼리 어떻게 만나는지로 봐요.</p>
      <div className="mt-5">
        <p className="m-0 mb-2 text-[15px] font-bold">말투</p>
        <div className="seg" role="group" aria-label="띠 궁합 풀이 말투">
          {(['A', 'B'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{MODE_NAME[m]}</button>
          ))}
        </div>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2 md:gap-8">
        {grid('내 띠', me, setMe, 'me')}
        {grid('상대 띠', you, pickYou, 'you')}
      </div>

      {me && picks && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2" id="tti-picks">
          <div className="soft">
            <p className="m-0 text-[15px] font-extrabold">{ttiName(me)}와 잘 맞는 띠</p>
            <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
              {picks.good.map((b) => <li key={b}><button type="button" className="chip !min-h-[44px]" onClick={() => pickYou(b)}>{ttiName(b)}</button></li>)}
            </ul>
          </div>
          <div className="soft">
            <p className="m-0 text-[15px] font-extrabold">{ttiName(me)}가 조심할 띠</p>
            <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
              {picks.careful.map((b) => <li key={b}><button type="button" className="chip !min-h-[44px]" onClick={() => pickYou(b)}>{ttiName(b)}</button></li>)}
            </ul>
            <p className="m-0 mt-2 text-[13px] text-muted">조심할 띠는 부딪히기 쉬운 지점이 있다는 뜻이지, 안 맞는다는 뜻은 아니에요.</p>
          </div>
        </div>
      )}

      {res && me && you ? (
        <div id="tti-result" className="rise mt-6 scroll-mt-4 border-t border-line pt-6 text-center">
          <p className="m-0 text-[15px] font-semibold text-muted">{ttiName(me)} × {ttiName(you)}</p>
          <h3 className="m-0 mt-1 text-[26px] font-extrabold tracking-[-0.03em]">띠 궁합 {res.score}점</h3>
          <div className="mt-4"><ScoreDial value={res.score} label="띠 궁합" color={color} /></div>
          <p className="m-0 mt-3 text-[13px] text-muted">두 띠의 지지 관계로 계산한 참고용 점수예요. 같은 두 띠면 언제나 같은 점수가 나와요.</p>
          <p className="m-0 mt-4"><span className="tag bg-paper-2 text-ink-2">{res.label}</span></p>
          <p className="m-0 mt-4 text-left text-[17px] leading-[1.75] text-ink-2">{res.text}</p>
          <p className={`m-0 mt-4 rounded-2xl p-5 text-left text-[17px] leading-relaxed font-semibold ${mode === 'A' ? 'bg-ju-soft' : 'bg-cheong-soft'}`}>{res.line}</p>
          <GunghapCard
            idPrefix="tti"
            data={{ mode, modeName: MODE_NAME[mode], a: ttiName(me), b: ttiName(you), suffix: '', score: res.score, line: res.line, basis: [`${ttiName(me)} · ${ttiName(you)} — ${res.label}`], site: CARD_SITE }}
            fileName={`yangmyeonsaju-tti-gunghap-${BRANCHES.indexOf(me) + 1}-${BRANCHES.indexOf(you) + 1}-${mode === 'A' ? 'direct' : 'cheer'}.png`}
            ariaLabel={`띠 궁합 카드: ${ttiName(me)} × ${ttiName(you)}, ${res.score}점`}
            note="카드에는 두 띠와 점수만 들어가요."
            toast={toast} shareText={shareText} pageUrl={pageUrl} />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <a className="btn bg-ink text-white" id="tti-x" href={xIntentUrl(shareText, pageUrl)} target="_blank" rel="noopener noreferrer">X 공유</a>
            <button type="button" id="tti-kakao" className="btn bg-[#fee500] text-[#191919]" onClick={() => shareOrCopy('띠 궁합', shareText, toast, pageUrl)}>카톡 공유</button>
          </div>
          <button type="button" className="mt-3 text-[15px] font-semibold text-muted underline-offset-4 hover:underline"
            onClick={() => setMode(mode === 'A' ? 'B' : 'A')}>
            {MODE_NAME[mode === 'A' ? 'B' : 'A']} 말투로 다시 읽기
          </button>
        </div>
      ) : (
        <p className="m-0 mt-5 rounded-2xl bg-paper-2 px-4 py-3 text-center text-[15px] font-semibold text-ink-2">
          {me ? '상대 띠를 고르면 바로 궁합 점수가 나와요.' : '내 띠부터 골라 주세요.'}
        </p>
      )}
    </section>
  );
}
