import { useState, type FormEvent } from 'react';
import { MODE_NAME } from '../config';
import { computeGunghap, gunghapLine, type GunghapResult } from '../lib/gunghap';
import type { Mode } from '../lib/match';
import { calculateSaju, InputError, type Calendar, type SajuResult } from '../lib/saju';
import { shareOrCopy, xIntentUrl } from '../lib/share';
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

  const pageUrl = typeof location !== 'undefined' ? location.origin + location.pathname : '';
  const shareText = out ? `우리 궁합 ${out.g.score}점이야 💞 (${out.a.ilju}일주 × ${out.b.ilju}일주) 너도 무료로 봐 봐! #궁합 #양면사주` : '';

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
          <div className="mt-5 grid grid-cols-2 gap-2">
            <a className="btn bg-ink text-white" href={xIntentUrl(shareText, pageUrl)} target="_blank" rel="noopener noreferrer">X 공유</a>
            <button type="button" className="btn bg-[#fee500] text-[#191919]" onClick={() => shareOrCopy('우리 궁합', shareText, toast.show, pageUrl)}>카톡 공유</button>
          </div>
          <button type="button" className="mt-3 text-[15px] font-semibold text-muted underline-offset-4 hover:underline"
            onClick={() => setMode(mode === 'A' ? 'B' : 'A')}>
            {MODE_NAME[mode === 'A' ? 'B' : 'A']} 말투로 다시 읽기
          </button>
        </section>
      )}
      {toast.node}
    </>
  );
}
