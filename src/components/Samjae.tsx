import { useState, type FormEvent } from 'react';
import { MODE_NAME } from '../config';
import { SAMJAE_HELPED, SAMJAE_TEXT } from '../content/samjae';
import { BRANCH_ANIMAL } from '../lib/constants';
import type { Mode } from '../lib/match';
import { calculateSaju, InputError, type Calendar } from '../lib/saju';
import { computeSamjae, samjaeAnimals, stageOf, STAGES, type Samjae } from '../lib/samjae';
import { SITE_TAG, copyText, sharePageUrl, shareOrCopy, xIntentUrl } from '../lib/share';
import { fortuneYear } from '../lib/yearFortune';
import { useToast } from './ui';

const digits = (v: string, n: number) => v.replace(/\D/g, '').slice(0, n);

/** /samjae/ 삼재 확인 — 생년월일은 이 브라우저 안에서만 계산하고 저장·전송하지 않는다 */
export function SamjaeApp() {
  const [cal, setCal] = useState<Calendar>('solar');
  const [leap, setLeap] = useState(false);
  const [y, setY] = useState('');
  const [m, setM] = useState('');
  const [d, setD] = useState('');
  const [mode, setMode] = useState<Mode>('A');
  const [out, setOut] = useState<Samjae | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const year = fortuneYear();

  function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (!/^\d{4}$/.test(y) || !m || !d) throw new InputError('생년월일을 모두 넣어 주세요. 예: 1991년 3월 5일');
      const r = calculateSaju({ year: Number(y), month: Number(m), day: Number(d), calendar: cal, leap: cal === 'lunar' && leap, hour: 'unknown', gender: 'none' });
      setOut(computeSamjae(r, year));
      requestAnimationFrame(() => document.getElementById('sj-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (err) {
      setError(err instanceof InputError ? err.message : '날짜를 확인해 주세요.');
    }
  }

  const A = mode === 'A';
  const pageUrl = sharePageUrl('samjae/');
  const t = out ? SAMJAE_TEXT[out.stage ?? 'none'][mode] : null;
  const shareText = out
    ? out.stage ? `${out.year}년 나는 ${out.ttiName} ${out.stage} 😮 너도 삼재인지 확인해 봐! #삼재 ${SITE_TAG}` : `${out.year}년 나는 삼재가 아니래 😌 너도 삼재인지 확인해 봐! #삼재 ${SITE_TAG}`
    : '';
  const thisYear = samjaeAnimals(year);
  const num = 'field text-center text-[18px] font-bold tabular-nums';
  const accent = A ? 'text-ju-deep' : 'text-cheong-deep';

  return (
    <>
      <form onSubmit={submit} noValidate className="card grid gap-5" id="sj-form">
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
        <button type="submit" className="btn-primary w-full text-[18px]">{year}년 삼재 확인하기</button>
        <p className="m-0 -mt-2 text-center text-[13px] text-muted">생년월일은 이 브라우저 안에서만 계산하고 저장하지 않아요.</p>
      </form>

      {out && t && (
        <section id="sj-result" aria-labelledby="sj-title" className="rise mt-4 grid scroll-mt-4 grid-cols-[minmax(0,1fr)] gap-4">
          <article className="card text-center">
            <p className={`m-0 text-[14px] font-bold ${accent}`}>{out.year}년 삼재 확인 · {MODE_NAME[mode]}</p>
            <p className="m-0 mt-4">
              <span className={`inline-block rounded-full px-5 py-2 text-[22px] font-extrabold ${out.stage ? 'bg-hwang-soft text-hwang-deep' : A ? 'bg-paper-2 text-ink' : 'bg-cheong-soft text-cheong-deep'}`} id="sj-stage">
                {out.stage ?? '삼재 아님'}
              </span>
            </p>
            <h2 id="sj-title" className="m-0 mt-3 text-[24px] leading-snug font-extrabold tracking-[-0.03em] sm:text-[28px]">{t.title}</h2>
            <p className="m-0 mt-2 text-[15px] font-semibold text-muted">{out.ttiName} · 입춘 기준 띠</p>
            <ol className="m-0 mt-5 grid list-none grid-cols-3 gap-2 p-0" aria-label={out.stage ? '이번 삼재 3년' : '다음 삼재 3년'} id="sj-years">
              {out.years.map((yy, i) => (
                <li key={yy} className={`min-w-0 rounded-2xl px-1 py-3 ${yy === out.year ? 'bg-hwang-soft ring-2 ring-hwang' : 'bg-paper-2'}`}>
                  <p className="m-0 text-[17px] font-extrabold tabular-nums">{yy}</p>
                  <p className="m-0 mt-0.5 text-[13px] font-bold text-ink-2">{STAGES[i]}</p>
                </li>
              ))}
            </ol>
            <p className="m-0 mt-3 text-[15px] font-semibold text-ink-2">
              {out.stage ? `이번 삼재는 ${out.years[2]}년에 끝나요.` : `다음 삼재는 ${out.years[0]}년부터 ${out.years[2]}년까지예요.`}
            </p>
          </article>

          <article className="card" aria-labelledby="sj-read">
            <h3 id="sj-read" className="m-0 text-[19px] font-extrabold tracking-[-0.02em]">{A ? '돌려 말하지 않고 읽으면' : '내 편에서 읽으면'}</h3>
            <p className="m-0 mt-3 text-[16.5px] leading-[1.8] text-ink-2">{t.body}</p>
            {out.stage && out.helped && <p className={`m-0 mt-3 rounded-2xl px-4 py-3 text-[15.5px] leading-[1.7] font-semibold ${A ? 'bg-paper-2 text-ink' : 'bg-cheong-soft text-ink'}`}>{SAMJAE_HELPED[mode]}</p>}
            <h4 className={`m-0 mt-5 text-[15px] font-bold ${accent}`}>{A ? '이렇게 대비하세요' : '이렇게 챙겨 보세요'}</h4>
            <ul className="m-0 mt-2 grid list-none gap-2 p-0" id="sj-tips">
              {t.tips.map((x) => (
                <li key={x} className="flex gap-2 text-[16px] leading-[1.7] text-ink-2"><span aria-hidden className={accent}>✓</span><span>{x}</span></li>
              ))}
            </ul>
          </article>

          {thisYear && (
            <article className="card" aria-labelledby="sj-who">
              <h3 id="sj-who" className="m-0 text-[17px] font-extrabold">{year}년 삼재인 띠</h3>
              <p className="m-0 mt-1 text-[15px] text-ink-2">
                {thisYear.members.map((b) => `${BRANCH_ANIMAL[b]}띠`).join(' · ')} — {thisYear.stage}
              </p>
              <p className="m-0 mt-1 text-[14px] text-muted">
                {year + 1}년에는 {(() => { const n = samjaeAnimals(year + 1); return n ? `${n.members.map((b) => `${BRANCH_ANIMAL[b]}띠`).join(' · ')} ${n.stage}` : '-'; })()}
                {stageOf(out.birthBranch, year + 1) ? ` · 나는 ${year + 1}년에 ${stageOf(out.birthBranch, year + 1)}` : ''}
              </p>
            </article>
          )}

          <div className="card">
            <p className="m-0 text-[15px] font-bold">결과 공유하기</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a className="btn bg-ink text-white" id="sj-x" href={xIntentUrl(shareText, pageUrl)} target="_blank" rel="noopener noreferrer">X 공유</a>
              <button type="button" id="sj-kakao" className="btn bg-[#fee500] text-[#191919]" onClick={() => shareOrCopy('내 삼재 확인', shareText, toast.show, pageUrl)}>카톡 공유</button>
            </div>
            <button type="button" id="sj-copy" className="btn-ghost mt-2 w-full"
              onClick={async () => toast.show((await copyText(`${shareText}\n${pageUrl}`)) ? '복사됐어요.' : '복사에 실패했어요. 길게 눌러 직접 복사해 주세요.')}>
              결과 문구 복사
            </button>
            <p className="m-0 mt-2 text-[13px] text-muted">공유 문구에는 띠와 삼재 여부만 들어가고 생년월일은 들어가지 않아요.</p>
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
