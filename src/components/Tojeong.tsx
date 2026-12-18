import { useState, type FormEvent } from 'react';
import { MODE_NAME } from '../config';
import type { Mode } from '../lib/match';
import { calculateSaju, InputError, type Calendar } from '../lib/saju';
import { SITE_TAG, copyText, sharePageUrl, shareOrCopy, xIntentUrl } from '../lib/share';
import { computeTojeong, tojeongMonths, tojeongReading, type MonthTone, type Tojeong } from '../lib/tojeong';
import { fortuneYear } from '../lib/yearFortune';
import { useToast } from './ui';

const digits = (v: string, n: number) => v.replace(/\D/g, '').slice(0, n);

const TONE_LABEL: Record<MonthTone, string> = { good: '좋은 달', normal: '보통', careful: '조심' };

/** /tojeong/ 토정비결 — 생년월일은 이 브라우저 안에서만 계산하고 저장·전송하지 않는다 */
export function TojeongApp() {
  const [cal, setCal] = useState<Calendar>('solar');
  const [leap, setLeap] = useState(false);
  const [y, setY] = useState('');
  const [m, setM] = useState('');
  const [d, setD] = useState('');
  const [mode, setMode] = useState<Mode>('A');
  const [out, setOut] = useState<Tojeong | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const year = fortuneYear();

  function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (!/^\d{4}$/.test(y) || !m || !d) throw new InputError('생년월일을 모두 넣어 주세요. 예: 1992년 10월 24일');
      const r = calculateSaju({ year: Number(y), month: Number(m), day: Number(d), calendar: cal, leap: cal === 'lunar' && leap, hour: 'unknown', gender: 'none' });
      setOut(computeTojeong(r, year));
      requestAnimationFrame(() => document.getElementById('tj-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (err) {
      setError(err instanceof InputError ? err.message : '날짜를 확인해 주세요.');
    }
  }

  const A = mode === 'A';
  const pageUrl = sharePageUrl('tojeong/');
  const shareText = out ? `${out.year}년 내 토정비결은 ${out.code}괘 "${out.title}" 📜 너도 무료로 봐 봐! #토정비결 ${SITE_TAG}` : '';
  const num = 'field text-center text-[18px] font-bold tabular-nums';

  return (
    <>
      <form onSubmit={submit} noValidate className="card grid gap-5" id="tj-form">
        <div>
          <p className="m-0 mb-2 text-[15px] font-bold">말투</p>
          <div className="seg" role="group" aria-label="풀이 말투">
            {(['A', 'B'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)}>{MODE_NAME[k]}</button>
            ))}
          </div>
        </div>
        <fieldset className="m-0 grid gap-2 border-0 p-0">
          <legend className="mb-2 p-0 text-[16px] font-bold">생년월일</legend>
          <div className="seg" role="group" aria-label="양력·음력">
            <button type="button" aria-pressed={cal === 'solar'} onClick={() => setCal('solar')}>양력</button>
            <button type="button" aria-pressed={cal === 'lunar'} onClick={() => setCal('lunar')}>음력</button>
          </div>
          <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2">
            <label><span className="sr-only">태어난 연도</span>
              <input className={num} inputMode="numeric" autoComplete="off" placeholder="예) 1992" value={y} onChange={(e) => setY(digits(e.target.value, 4))} /></label>
            <label><span className="sr-only">태어난 월</span>
              <input className={num} inputMode="numeric" autoComplete="off" placeholder="월" value={m} onChange={(e) => setM(digits(e.target.value, 2))} /></label>
            <label><span className="sr-only">태어난 일</span>
              <input className={num} inputMode="numeric" autoComplete="off" placeholder="일" value={d} onChange={(e) => setD(digits(e.target.value, 2))} /></label>
          </div>
          {cal === 'lunar' && (
            <label className="mt-1 flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-ink-2">
              <input type="checkbox" className="h-5 w-5 accent-ink" checked={leap} onChange={(e) => setLeap(e.target.checked)} /> 윤달에 태어났어요
            </label>
          )}
        </fieldset>
        {error && <p role="alert" className="m-0 rounded-2xl bg-ju-soft px-4 py-3 text-[15px] font-semibold text-ju-deep">{error}</p>}
        <button type="submit" className="btn-primary w-full text-[18px]">{year}년 토정비결 보기</button>
        <p className="m-0 -mt-2 text-center text-[13px] text-muted">생년월일은 이 브라우저 안에서만 계산하고 저장하지 않아요.</p>
      </form>

      {out && (
        <section id="tj-result" aria-labelledby="tj-title" className="rise mt-4 grid scroll-mt-4 grid-cols-[minmax(0,1fr)] gap-4">
          <article className="card text-center">
            <p className={`m-0 text-[14px] font-bold ${A ? 'text-ju-deep' : 'text-cheong-deep'}`}>{out.year}년 토정비결 · {MODE_NAME[mode]}</p>
            <div className="mt-4 flex justify-center gap-2" aria-label={`괘 번호 ${out.code}`}>
              {[['상괘', out.sang], ['중괘', out.jung], ['하괘', out.ha]].map(([l, n]) => (
                <div key={l} className="max-w-[84px] min-w-0 flex-1 rounded-2xl bg-paper-2 py-3">
                  <p className="m-0 text-[13px] font-bold text-muted">{l}</p>
                  <p className="m-0 text-[32px] leading-tight font-extrabold tabular-nums">{n}</p>
                </div>
              ))}
            </div>
            <p className="m-0 mt-4 text-[15px] font-semibold text-muted">{out.code}괘</p>
            <h2 id="tj-title" className="m-0 mt-1 text-[24px] leading-snug font-extrabold tracking-[-0.03em] sm:text-[28px]">“{out.title}”</h2>
            <p className="m-0 mt-4 rounded-2xl bg-paper-2 px-5 py-4 text-left text-[17px] leading-[1.75] text-ink">{out.body}</p>
          </article>

          <article className="card" aria-labelledby="tj-read">
            <h3 id="tj-read" className="m-0 text-[19px] font-extrabold tracking-[-0.02em]">{A ? '돌려 말하지 않고 읽으면' : '내 편에서 읽으면'}</h3>
            <ol className="m-0 mt-4 grid list-none gap-4 p-0">
              {tojeongReading(out, mode).map((x, i) => (
                <li key={x.label} className="flex gap-3">
                  <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[14px] font-extrabold text-white ${A ? 'bg-ju-deep' : 'bg-cheong-deep'}`} aria-hidden>{i + 1}</span>
                  <div className="min-w-0">
                    <p className={`m-0 text-[14px] font-bold ${A ? 'text-ju-deep' : 'text-cheong-deep'}`}>{x.label}</p>
                    <p className="m-0 mt-1 text-[16.5px] leading-[1.75] text-ink-2">{x.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </article>

          <article className="card" aria-labelledby="tj-months">
            <h3 id="tj-months" className="m-0 text-[19px] font-extrabold tracking-[-0.02em]">달마다 한 줄 (음력)</h3>
            <p className="m-0 mt-1 text-[14px] text-muted">{out.ttiName}와 그달 지지의 합·충으로 좋은 달과 조심할 달을 골랐어요.</p>
            <ul className="m-0 mt-4 grid list-none gap-2 p-0 sm:grid-cols-2" id="tj-month-list">
              {tojeongMonths(out, mode).map((x) => (
                <li key={x.month} className="flex gap-3 rounded-2xl border border-line px-4 py-3">
                  <div className="w-[58px] shrink-0">
                    <p className="m-0 text-[16px] font-extrabold">{x.month}월</p>
                    <span className={`tag mt-1 inline-block px-2 py-0.5 text-[12px] ${x.tone === 'good' ? (A ? 'bg-ju-soft text-ju-deep' : 'bg-cheong-soft text-cheong-deep') : x.tone === 'careful' ? 'bg-hwang-soft text-hwang-deep' : 'bg-paper-2 text-ink-2'}`}>{TONE_LABEL[x.tone]}</span>
                  </div>
                  <p className="m-0 text-[15.5px] leading-[1.65] text-ink-2">{x.line}</p>
                </li>
              ))}
            </ul>
          </article>

          <details className="card !py-4">
            <summary className="flex min-h-[44px] cursor-pointer items-center text-[15px] font-bold text-ink-2">괘는 이렇게 나왔어요</summary>
            <ul className="m-0 mt-2 grid list-none gap-1.5 p-0 text-[14px] text-ink-2">
              <li><b>상괘 {out.sang}</b> · {out.basis.sang}</li>
              <li><b>중괘 {out.jung}</b> · {out.basis.jung}</li>
              <li><b>하괘 {out.ha}</b> · {out.basis.ha}</li>
            </ul>
          </details>

          <div className="card">
            <p className="m-0 text-[15px] font-bold">결과 공유하기</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a className="btn bg-ink text-white" id="tj-x" href={xIntentUrl(shareText, pageUrl)} target="_blank" rel="noopener noreferrer">X 공유</a>
              <button type="button" id="tj-kakao" className="btn bg-[#fee500] text-[#191919]" onClick={() => shareOrCopy('내 토정비결', shareText, toast.show, pageUrl)}>카톡 공유</button>
            </div>
            <button type="button" id="tj-copy" className="btn-ghost mt-2 w-full"
              onClick={async () => toast.show((await copyText(`${shareText}\n${pageUrl}`)) ? '복사됐어요.' : '복사에 실패했어요. 길게 눌러 직접 복사해 주세요.')}>
              결과 문구 복사
            </button>
            <p className="m-0 mt-2 text-[13px] text-muted">공유 문구에는 괘 번호와 괘 이름만 들어가고 생년월일은 들어가지 않아요.</p>
            <button type="button" className="mt-3 w-full text-[15px] font-semibold text-muted underline-offset-4 hover:underline"
              onClick={() => setMode(A ? 'B' : 'A')}>
              {MODE_NAME[A ? 'B' : 'A']} 말투로 다시 읽기
            </button>
          </div>
        </section>
      )}
      {toast.node}
    </>
  );
}
