import { useCallback, useEffect, useMemo, useState } from 'react';
import { MODE_NAME, href } from '../config';
import { RELATION_DESC } from '../lib/branch-relations';
import { BRANCH_ANIMAL, BRANCH_HANJA, STEM_HANJA } from '../lib/constants';
import { ELEMENT_STATE_LABEL, loadSajuData, matchReading, tenGodBody, type Mode } from '../lib/match';
import { computeNewYear, YEAR, YEAR_CODE, YEAR_HANJA, type NewYearReading } from '../lib/newyear';
import type { SajuResult } from '../lib/saju';
import { SITE_TAG, sharePageUrl, shareOrCopy } from '../lib/share';
import { iljuPath } from '../lib/slugs';
import { highlightMonth, monthlyFortune } from '../lib/monthly';
import { useToday } from '../lib/today';
import { SajuForm } from './SajuForm';
import { ScoreDial } from './TodayHero';
import { ElementChip, SectionHead, useToast } from './ui';

/** /2027/ 페이지의 계산기 — 브라우저에서만 동작, 입력값은 저장·전송하지 않는다 */
export function NewYearApp() {
  const [result, setResult] = useState<SajuResult | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Mode>('A');
  const toast = useToast();
  // 풀이 데이터(약 64KB)는 첫 화면에 필요 없어서, 입력을 시작하거나 결과를 낼 때 불러온다
  const startLoad = useCallback(() => { loadSajuData().then(() => setReady(true)); }, []);
  useEffect(() => { if (result) startLoad(); }, [result, startLoad]);
  const ny = useMemo(() => (result && ready ? computeNewYear(result) : null), [result, ready]);

  useEffect(() => {
    if (ny) requestAnimationFrame(() => document.getElementById('ny-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, [ny]);

  return (
    <>
      <div onFocusCapture={startLoad} onPointerDownCapture={startLoad}>
        <SajuForm id="ny-input" title={`내 ${YEAR} 신년운세 보기`} submitLabel={`${YEAR} 신년운세 보기`} onResult={setResult} />
      </div>
      {result && !ready && (
        <p role="status" className="m-0 mt-4 flex items-center justify-center gap-3 text-[16px] font-semibold text-muted">
          <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-paper-2 border-t-ju" aria-hidden />
          신년운세를 계산하는 중이에요
        </p>
      )}
      {result && ny && <NewYearResult r={result} ny={ny} mode={mode} setMode={setMode} toast={toast.show} />}
      {toast.node}
    </>
  );
}

function NewYearResult({ r, ny, mode, setMode, toast }: { r: SajuResult; ny: NewYearReading; mode: Mode; setMode: (m: Mode) => void; toast: (m: string) => void }) {
  const reading = matchReading(r);
  const A = reading.modeA, B = reading.modeB;
  // 검색·공유에 많이 쓰는 말(2027 신년운세, 정미년 운세)을 해시태그로, 본문은 짧게
  const shareText = `내 ${YEAR} 신년운세 점수는 ${ny.score}점! ${YEAR_CODE}년은 ${r.ilju}일주인 나에게 '${ny.stemTenGod}의 해'래. 너도 무료로 봐 봐 #${YEAR}신년운세 #${YEAR_CODE}년운세 ${SITE_TAG} #${r.ilju}사주`;
  const pageUrl = sharePageUrl(`${YEAR}/`);

  const share = () => shareOrCopy(`${YEAR} 신년운세`, shareText, toast, pageUrl);

  return (
    <section id="ny-result" aria-labelledby="ny-result-title" className="rise py-4">
      <div className="sticky top-[60px] z-20 -mx-4 border-b border-line bg-white px-4 pt-2 pb-3 sm:-mx-6 sm:px-6">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="풀이 모드">
          {([['A', MODE_NAME.A, '지적 + 해결책', 'bg-ju-deep'], ['B', MODE_NAME.B, '강점 + 작은 행동', 'bg-cheong-deep']] as const).map(([m, t, s, on]) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
              className={`min-h-[60px] rounded-2xl px-2 py-2 text-[16px] font-extrabold transition ${mode === m ? `${on} text-white` : 'bg-paper-2 text-ink-2'}`}>
              {t}<small className={`block text-[12.5px] font-semibold ${mode === m ? 'text-white' : 'text-muted'}`}>{s}</small>
            </button>
          ))}
        </div>
      </div>

      <article className="card mt-3 text-center">
        <p className="kicker m-0">{YEAR} {YEAR_CODE}({YEAR_HANJA})년 · {r.ilju}일주</p>
        <h2 id="ny-result-title" className="h-serif m-0 mt-1 text-[26px] font-black">
          {YEAR_CODE}년은 나에게 <span className={mode === 'A' ? 'text-ju' : 'text-cheong'}>{ny.stemTenGod}</span>의 해
        </h2>
        <div className="mt-4"><ScoreDial value={ny.score} /></div>
        <p className="m-0 mt-2 text-[13px] text-muted">세운과 일간의 관계({ny.stemRelation}), 일지와 미(未)의 관계, 오행 보충 여부로 계산한 <b>참고용</b> 점수예요.</p>
      </article>

      <article className="card mt-4">
        <SectionHead kicker="세운 × 일간" title={`${YEAR}년에 들어오는 두 가지 기운`} />
        <div className="grid gap-3 sm:grid-cols-2">
          <YearForce label="천간 정(丁) 화" tenGod={ny.stemTenGod} text={tenGodBody(ny.stemTenGod, mode)} note="한 해의 겉으로 드러나는 일" />
          <YearForce label="지지 미(未) 토" tenGod={ny.branchTenGod} text={tenGodBody(ny.branchTenGod, mode)} note="한 해의 바탕과 환경" />
        </div>
      </article>

      <MonthlyCards r={r} mode={mode} />

      <article className="card mt-4">
        <SectionHead kicker="일지 × 미(未)" title={`내 일지 ${r.dayBranch}(${BRANCH_HANJA[r.dayBranch]})와 ${YEAR_CODE}년`}
          desc="일지는 나 자신이 서 있는 자리이자 배우자 자리예요." />
        {ny.branchRelations.length ? (
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {ny.branchRelations.map((k) => (
              <li key={k} className="rounded-2xl bg-paper-2/60 px-4 py-3">
                <p className="m-0 text-[16px] font-extrabold">{r.dayBranch}·미 {k === '동일' ? '같은 지지' : k}</p>
                <p className="m-0 mt-1 text-[15.5px] text-ink-2">{RELATION_DESC[k]}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 rounded-2xl bg-paper-2/60 px-4 py-3 text-[16px]">일지 {r.dayBranch}와 미 사이에는 합·충·형 같은 두드러진 관계가 없어요. 천간의 흐름을 중심으로 보면 돼요.</p>
        )}
      </article>

      {ny.shifts && (
        <article className="card mt-4">
          <SectionHead kicker="오행 변화" title="정미년이 더해 주는 화(火)·토(土)" desc="원국 오행에 올해의 천간·지지를 더했을 때의 변화예요." />
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {ny.shifts.map((s) => (
              <li key={s.element} className="flex gap-3 rounded-2xl bg-paper-2/60 px-4 py-3">
                <ElementChip el={s.element} />
                <div>
                  <p className="m-0 text-[16px] font-extrabold">{s.element} {s.before}개 → {s.after}개 · {ELEMENT_STATE_LABEL[s.from]} → {ELEMENT_STATE_LABEL[s.to]}</p>
                  {s.text && <p className="m-0 mt-1 text-[15.5px] text-ink-2">{s.text}</p>}
                </div>
              </li>
            ))}
          </ul>
        </article>
      )}

      {ny.daeun && (
        <article className="card mt-4">
          <SectionHead kicker="대운 속의 한 해" title={`${YEAR}년은 ${ny.daeun.korean} 대운 안에 있어요`} />
          <p className="m-0 text-[16px]">
            {ny.daeun.age}세부터 시작한 {ny.daeun.korean}({STEM_HANJA[ny.daeun.korean[0] as keyof typeof STEM_HANJA]}{BRANCH_HANJA[ny.daeun.korean[1] as keyof typeof BRANCH_HANJA]}) 대운의 {ny.ageIn2027! - ny.daeun.age + 1}년째예요.
            10년의 큰 흐름 안에서 {YEAR_CODE}년이 어떤 역할을 하는지 함께 보면 좋아요.
          </p>
        </article>
      )}

      <aside className={`mt-4 rounded-[24px] p-6 ${mode === 'A' ? 'bg-ju-soft' : 'bg-cheong-soft'}`}>
        <h3 className={`m-0 text-[15px] font-extrabold ${mode === 'A' ? 'text-ju-deep' : 'text-cheong-deep'}`}>{YEAR}년을 위한 {mode === 'A' ? '직설' : '응원'} — {r.ilju}일주</h3>
        {mode === 'A' ? (
          <>
            <p className="m-0 mt-2 text-[17px] font-semibold">{A.caution}</p>
            <p className="m-0 mt-3 text-[17px] font-semibold">{A.solution}</p>
          </>
        ) : (
          <>
            <p className="m-0 mt-2 text-[17px] font-semibold">{B.strength}</p>
            <p className="m-0 mt-3 text-[17px] font-semibold">{B.action}</p>
            <p className="h-serif m-0 mt-3 text-[19px] font-black text-cheong">“{B.cheerLine}”</p>
          </>
        )}
      </aside>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <a className="btn bg-ink text-white" target="_blank" rel="noopener noreferrer"
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`}>X에 공유하기</a>
        <button type="button" className="btn bg-[#fee500] text-[#191919]" onClick={share}>카톡으로 공유하기</button>
        <a className="btn-ghost" href={href('saju/')}>전체 사주 풀이 보기</a>
      </div>
      <p className="m-0 mt-3 text-[13px] text-muted">
        {BRANCH_ANIMAL[r.dayBranch]}의 자리에 선 {r.ilju}일주의 일주 풀이 전체는 <a className="font-bold text-ju-deep" href={href(iljuPath(r.ilju))}>{r.ilju}일주 페이지</a>에서도 볼 수 있어요.
      </p>
    </section>
  );
}

function YearForce({ label, tenGod, text, note }: { label: string; tenGod: string; text: string; note: string }) {
  return (
    <div className="rounded-2xl bg-paper-2/60 p-4">
      <p className="m-0 text-[13px] font-bold text-muted">{label} · {note}</p>
      <p className="h-serif m-0 mt-1 text-[22px] font-black">{tenGod}</p>
      <p className="m-0 mt-1 text-[16px]">{text}</p>
    </div>
  );
}

/** 2027년 1~12월 — 월간(월주의 천간)이 내 일간에게 어떤 십신인지로 본 월별 운세 */
function MonthlyCards({ r, mode }: { r: SajuResult; mode: Mode }) {
  const months = useMemo(() => monthlyFortune(r.dayStem), [r.dayStem]);
  const hl = highlightMonth(useToday());
  const A = mode === 'A';
  const accentText = A ? 'text-ju-deep' : 'text-cheong-deep';
  const accentRing = A ? 'border-ju bg-ju-soft' : 'border-cheong bg-cheong-soft';
  return (
    <article className="card mt-4" id="ny-monthly" aria-label={`${YEAR}년 월별 운세`}>
      <SectionHead kicker="월운 × 일간" title={`${YEAR}년 월별 운세`}
        desc={`달마다 바뀌는 월주의 천간이 내 일간 ${r.dayStem}${STEM_HANJA[r.dayStem]}에게 어떤 십신인지로 본 흐름이에요.`} />
      {/* 한눈에 보기: 12달 요약 */}
      <ol className="m-0 grid list-none grid-cols-4 gap-1.5 p-0 sm:grid-cols-6" aria-label="12달 한눈에 보기">
        {months.map((m) => {
          const on = hl?.month === m.month;
          return (
            <li key={m.month}>
              <a href={`#ny-m${m.month}`} aria-current={on ? 'date' : undefined}
                className={`block h-full rounded-2xl border px-1 py-2.5 text-center no-underline transition ${on ? accentRing : 'border-line bg-white hover:bg-paper-2/60'}`}>
                <span className={`block text-[13px] font-bold ${on ? accentText : 'text-muted'}`}>{on ? hl!.label : `${m.month}월`}</span>
                <span className="block text-[16px] font-extrabold text-ink">{on ? `${m.month}월` : m.tenGod}</span>
                {on ? <span className="block text-[12px] text-ink-2">{m.tenGod}</span> : <span className="hidden truncate px-1 text-[12px] text-ink-2 sm:block">{m.keywords[0]}</span>}
              </a>
            </li>
          );
        })}
      </ol>
      <ol className="m-0 mt-4 grid list-none gap-3 p-0 md:grid-cols-2">
        {months.map((m) => {
          const on = hl?.month === m.month;
          return (
            <li key={m.month} id={`ny-m${m.month}`} aria-current={on ? 'date' : undefined}
              className={`scroll-mt-[150px] rounded-2xl border-2 p-4 ${on ? accentRing : 'border-transparent bg-paper-2/60'}`}>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <h3 className="m-0 text-[20px] font-black">{m.month}월</h3>
                <span className="text-[13px] font-semibold text-muted">{m.pillar}월 · {m.month}/{m.startDay} {m.term} 무렵부터</span>
                {on && <span className={`tag ml-auto px-2.5 py-0.5 text-[12px] text-white ${A ? 'bg-ju-deep' : 'bg-cheong-deep'}`}>{hl!.label}</span>}
              </div>
              <p className="m-0 mt-2 flex flex-wrap items-center gap-1.5">
                <span className={`text-[16px] font-extrabold ${accentText}`}>{m.tenGod}의 달</span>
                {m.keywords.map((k) => <span key={k} className="tag bg-white text-[12.5px] text-ink-2">#{k}</span>)}
              </p>
              <p className="m-0 mt-2 text-[15.5px] leading-relaxed">{m.total} {m.season}</p>
              <p className={`m-0 mt-2 text-[15px] font-bold ${accentText}`}>{A ? '직설' : '응원'} · {m.tip[mode]}</p>
            </li>
          );
        })}
      </ol>
      <p className="m-0 mt-3 text-[13px] text-muted">월주는 절기 기준이라 달 초 며칠은 앞 달의 기운이 이어져요. 달마다 월간과 내 일간의 관계로 풀었어요.</p>
    </article>
  );
}
