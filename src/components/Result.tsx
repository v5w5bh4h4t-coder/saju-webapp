import type { ReactNode } from 'react';
import { BRANCH_ANIMAL, BRANCH_HANJA, STEM_ELEMENT, STEM_HANJA } from '../lib/constants';
import { daeunReading, tenGodBody, type Mode, type Reading } from '../lib/match';
import type { SajuResult } from '../lib/saju';
import type { ScoreItem } from '../lib/score';
import { ElementNotes, ElementPentagon, ElementRatio } from './FiveElements';
import { ShareCard } from './ShareCard';
import { AdSlot, ElementChip, SectionHead } from './ui';

export const DISCLAIMER = '본 서비스는 오락·참고용입니다. 의료·법률·재정적 판단을 대신하지 않습니다.';

interface Props {
  result: SajuResult;
  reading: Reading;
  scores: ScoreItem[] | null;
  mode: Mode;
  setMode: (m: Mode) => void;
  onRetry: () => void;
  toast: (m: string) => void;
}

export function Result({ result: r, reading, scores, mode, setMode, onRetry, toast }: Props) {
  const m = mode === 'A' ? reading.modeA : reading.modeB;
  const mA = reading.modeA, mB = reading.modeB;
  const full = r.full;
  const notices: string[] = [];
  if (full && !full.hourKnown) notices.push('시간을 몰라 시주는 제외하고 풀이합니다. 일주 중심 풀이입니다.');
  if (full && !full.genderSelected) notices.push('성별 미선택 — 순행 기준으로 표시합니다.');
  const score = (k: ScoreItem['key']) => scores?.find((s) => s.key === k)?.value;

  return (
    <section id="sec-result" aria-labelledby="result-title" className={`rise py-4 ${mode === 'A' ? 'mode-a' : 'mode-b'}`}>
      <h2 id="result-title" className="sr-only">사주 결과</h2>

      {/* 모드 토글 — 상단 고정 */}
      <div className="sticky top-[60px] z-20 -mx-4 bg-paper/92 px-4 pt-2 pb-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="풀이 모드">
          <ModeButton active={mode === 'A'} onClick={() => setMode('A')} tone="ju" title="정통 팩폭 사주" sub="지적 + 해결책" />
          <ModeButton active={mode === 'B'} onClick={() => setMode('B')} tone="cheong" title="내 편 응원 사주" sub="강점 + 작은 행동" />
        </div>
      </div>

      {notices.length > 0 && (
        <p className="m-0 mt-2 rounded-2xl border border-hwang/40 bg-hwang-soft px-4 py-3 text-[15px] font-semibold text-ink-2">
          {notices.join(' ')}
        </p>
      )}

      {/* 일주 요약 카드 */}
      <article className="card mt-4 text-center">
        <div className="seal mx-auto h-[92px] w-[92px] text-[40px] leading-none">
          <span className="flex flex-col leading-[1.05]">
            <span>{STEM_HANJA[r.dayStem]}</span><span>{BRANCH_HANJA[r.dayBranch]}</span>
          </span>
        </div>
        <p className="m-0 mt-4 text-[15px] font-bold text-muted">
          {r.ilju}일주 · 일간 {r.dayStem}{r.dayElement} · {BRANCH_ANIMAL[r.dayBranch]}의 자리
        </p>
        <p className="h-serif accent-text m-0 mt-2 text-[24px] leading-snug font-black sm:text-[28px]">{m.title}</p>
        {reading.keywords && (
          <ul className="m-0 mt-4 flex list-none flex-wrap justify-center gap-2 p-0">
            {reading.keywords.personality.map((k) => <li key={k} className="tag bg-paper-2 px-3 py-1 text-[14px] text-ink-2">#{k}</li>)}
          </ul>
        )}
        {!full && (
          <div className="mt-5 rounded-2xl bg-paper-2/60 p-4">
            <p className="m-0 text-[15px] text-ink-2">공유 링크로 들어와 <b>일주 풀이만</b> 보고 있어요. 점수·오행·대운은 생년월일이 있어야 계산돼요.</p>
            <button type="button" className="btn-primary mt-3 w-full" onClick={onRetry}>내 생년월일로 다시 보기</button>
          </div>
        )}
      </article>

      {/* 점수 카드 */}
      {scores && (
        <article className="card mt-4" id="sec-score">
          <SectionHead kicker="참고용 점수" title="내 사주 점수표" desc="오행 균형·십신 분포·현재 대운 관계로 계산한 참고용 지표예요. 같은 생년월일이면 언제나 같은 점수가 나와요." />
          <div className="grid grid-cols-2 gap-3">
            {scores.map((s) => (
              <div key={s.key} className={`rounded-2xl border p-4 ${s.key === 'total' ? 'border-ju/40 bg-ju-soft' : 'border-line bg-paper-2/40'}`}>
                <p className="m-0 text-[15px] font-bold text-ink-2">{s.label}</p>
                <p className="m-0 flex items-baseline gap-1">
                  <span className="h-serif text-[42px] leading-tight font-black">{s.value}</span>
                  <span className="text-[14px] font-bold text-muted">점</span>
                </p>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-card">
                  <div className="h-full rounded-full bg-ju" style={{ width: `${s.value}%` }} />
                </div>
                <p className="m-0 mt-2 text-[12.5px] leading-snug text-muted">{s.basis.join(' · ')}</p>
              </div>
            ))}
          </div>
          <p className="m-0 mt-3 text-[13px] text-muted">※ 점수는 운명을 정하는 값이 아니라 지금의 흐름을 가늠하는 참고용이에요.</p>
        </article>
      )}

      {/* 사주 원국 */}
      {full && (
        <article className="card mt-4" id="sec-pillars">
          <SectionHead kicker="사주팔자" title="사주 원국" desc={`${full.solar.year}년 ${full.solar.month}월 ${full.solar.day}일(양력) 기준 · 만 ${full.age}세`} />
          <div className="grid grid-cols-4 gap-2">
            {[...full.pillars].reverse().map((p) => {
              const hidden = p.key === 'hour' && !full.hourKnown;
              const me = p.key === 'day';
              return (
                <div key={p.key} className={`rounded-2xl border px-1 py-3 text-center ${me ? 'border-ju bg-ju-soft' : 'border-line bg-paper-2/40'}`}>
                  <p className="m-0 text-[13px] font-bold text-muted">{p.label}{me && ' · 나'}</p>
                  {hidden ? (
                    <>
                      <p className="h-serif m-0 mt-2 text-[30px] text-muted">—</p>
                      <p className="m-0 text-[13px] text-muted">시간 모름</p>
                    </>
                  ) : (
                    <>
                      <p className="m-0 mt-1 text-[12px] text-muted">{p.stemTenGod}</p>
                      <p className="h-serif m-0 text-[30px] leading-tight font-black">{STEM_HANJA[p.stem]}</p>
                      <p className="h-serif m-0 text-[30px] leading-tight font-black">{BRANCH_HANJA[p.branch]}</p>
                      <p className="m-0 text-[12px] text-muted">{p.branchTenGod}</p>
                      <p className="m-0 mt-1 text-[15px] font-bold">{p.stem}{p.branch}</p>
                      <div className="mt-1.5 flex justify-center gap-1">
                        <ElementChip el={p.stemElement} /><ElementChip el={p.branchElement} />
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <p className="m-0 mt-3 text-[13px] text-muted">칸 위·아래 작은 글씨는 일간 기준 십신(천간·지지 본기)이에요.</p>
        </article>
      )}

      {/* 오행 균형 */}
      {full && (
        <article className="card mt-4" id="sec-ohaeng">
          <SectionHead kicker="오행 균형" title="내 사주에 어떤 기운이 부족할까?" desc={`천간·지지 ${full.countedTotal}개 기준`} />
          <ElementRatio counts={full.counts} total={full.countedTotal} />
          <div className="my-5 border-t border-dashed border-line" />
          <ElementPentagon counts={full.counts} dayElement={r.dayElement} />
          <div className="mt-5"><ElementNotes counts={full.counts} /></div>
        </article>
      )}

      <AdSlot slot="middle" label="결과 중간 광고 (300×250 / 336×280)" />

      {/* 고민별 상황 카드 */}
      <div className="mt-6">
        <SectionHead kicker="고민별 풀이" title={mode === 'A' ? '돌려 말하지 않는 내 사주' : '무조건 내 편, 내 사주'} />
        <div className="grid gap-4 md:grid-cols-2">
          <SituationCard emoji="🪞" title="나는 어떤 사람일까?" tag="성격" keywords={reading.keywords?.personality} text={m.personality} />
          <SituationCard emoji="💌" title="내 연애 스타일은?" tag="썸·연애·재회" keywords={reading.keywords?.love} text={m.love} score={score('love')} />
          <SituationCard emoji="💰" title="돈은 어떻게 모일까?" tag="재물·커리어" keywords={reading.keywords?.wealth} text={m.wealth} score={score('wealth')} />
          <SituationCard emoji="🧭" title="일은 어디서 빛날까?" tag="재물·커리어" keywords={reading.keywords?.career} text={m.career} score={score('career')} />
        </div>

        {mode === 'A' ? (
          <Callout tone="ju" items={[['조심할 점', mA.caution], ['현실적인 해결책 1개', mA.solution]]} />
        ) : (
          <Callout tone="cheong" items={[['당신의 가장 큰 강점', mB.strength], ['지금 할 수 있는 작은 행동', mB.action]]} footer={mB.cheerLine} />
        )}
      </div>

      {/* 십신 */}
      {full && full.topTenGods.length > 0 && (
        <article className="card mt-4" id="sec-sipsin">
          <SectionHead kicker="십신" title="나를 움직이는 십신 2가지" desc="월간·월지를 우선으로 가장 두드러진 십신을 골랐어요." />
          <ul className="m-0 grid list-none gap-3 p-0">
            {full.topTenGods.map((t) => (
              <li key={t} className="rounded-2xl bg-paper-2/60 p-4">
                <p className="h-serif m-0 text-[20px] font-black">{t}</p>
                <p className="m-0 mt-1 text-[16px]">{tenGodBody(t, mode)}</p>
              </li>
            ))}
          </ul>
        </article>
      )}

      {/* 대운 */}
      {full && <DaeunCard r={r} />}

      {/* 오늘의 한 줄 + 공유 */}
      <ShareCard result={r} reading={reading} mode={mode} toast={toast} />

      <p className="m-0 mt-5 rounded-2xl border border-line bg-card px-4 py-3 text-center text-[14px] text-muted">{DISCLAIMER}</p>
    </section>
  );
}

function ModeButton({ active, onClick, tone, title, sub }: { active: boolean; onClick: () => void; tone: 'ju' | 'cheong'; title: string; sub: string }) {
  const on = tone === 'ju' ? 'border-ju bg-ju text-white' : 'border-cheong bg-cheong text-white';
  return (
    <button type="button" aria-pressed={active} onClick={onClick}
      className={`min-h-[60px] rounded-2xl border-2 px-2 py-2 text-[16px] font-extrabold transition ${active ? on : 'border-line bg-card text-ink-2'}`}>
      {title}
      <small className={`block text-[12.5px] font-semibold ${active ? 'text-white/85' : 'text-muted'}`}>{sub}</small>
    </button>
  );
}

function SituationCard({ emoji, title, tag, keywords, text, score }: {
  emoji: string; title: string; tag: string; keywords?: string[]; text: string; score?: number;
}) {
  return (
    <article className="card flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="tag bg-paper-2 text-ink-2">{tag}</span>
          <h3 className="h-serif m-0 mt-2 text-[21px] leading-snug font-black"><span aria-hidden className="mr-1.5">{emoji}</span>{title}</h3>
        </div>
        {score != null && (
          <div className="shrink-0 rounded-2xl bg-ju-soft px-3 py-1.5 text-center">
            <span className="h-serif block text-[24px] leading-none font-black text-ju">{score}</span>
            <span className="text-[11px] font-bold text-ju">참고 점수</span>
          </div>
        )}
      </div>
      {keywords && (
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
          {keywords.map((k) => <li key={k} className="tag accent-text bg-card ring-1 ring-line">#{k}</li>)}
        </ul>
      )}
      <p className="m-0 mt-3 text-[17px] leading-[1.75]">{text}</p>
    </article>
  );
}

function Callout({ tone, items, footer }: { tone: 'ju' | 'cheong'; items: [string, string][]; footer?: ReactNode }) {
  const cls = tone === 'ju' ? 'border-ju/35 bg-ju-soft' : 'border-cheong/35 bg-cheong-soft';
  return (
    <aside className={`mt-4 rounded-[22px] border p-5 ${cls}`}>
      {items.map(([h, t], i) => (
        <div key={h} className={i ? 'mt-4' : ''}>
          <h3 className={`m-0 text-[15px] font-extrabold ${tone === 'ju' ? 'text-ju-deep' : 'text-cheong'}`}>{h}</h3>
          <p className="m-0 mt-1 text-[17px] font-semibold">{t}</p>
        </div>
      ))}
      {footer && <p className="h-serif m-0 mt-4 text-[19px] font-black text-cheong">“{footer}”</p>}
    </aside>
  );
}

function DaeunCard({ r }: { r: SajuResult }) {
  const full = r.full!;
  const d = daeunReading(r)!;
  const intro = d.started
    ? `지금은 ${d.current.age}세부터 ${d.current.age + 9}세까지 이어지는 ${d.current.korean} 대운(${d.element} 기운) 구간이에요.`
    : `첫 대운은 ${d.current.age}세부터 시작하는 ${d.current.korean} 대운(${d.element} 기운)이에요.`;
  const nextEl = d.next ? STEM_ELEMENT[d.next.pillar.heavenlyStem] : null;
  return (
    <article className="card mt-4" id="sec-daeun">
      <SectionHead kicker="대운 흐름" title="지금 내 대운은 어떤 흐름일까?"
        desc={`${full.luck.forward ? '순행' : '역행'} · 대운수 ${full.luck.startAge}세 · 만 ${full.age}세 기준`} />
      <div className="rounded-2xl bg-paper-2/60 p-4">
        <p className="m-0 text-[15px] font-bold text-ink-2">현재 대운 · 일간과 <span className="text-ju">{d.relation}</span></p>
        <p className="m-0 mt-1 text-[17px]">{intro} {d.text}</p>
        {d.next && (
          <p className="m-0 mt-3 border-t border-dashed border-line pt-3 text-[16px] text-ink-2">
            <b>다음 대운</b> · {d.next.age}세부터 {d.next.korean} 대운({nextEl} 기운)
          </p>
        )}
      </div>
      <ol className="no-scrollbar m-0 mt-4 flex list-none gap-2 overflow-x-auto p-0 pb-1" aria-label="대운 목록">
        {full.luck.pillars.slice(0, 8).map((p, i) => {
          const now = d.started && i === full.luck.pillars.indexOf(d.current);
          return (
            <li key={p.age} className={`min-w-[70px] rounded-2xl border px-2 py-2.5 text-center ${now ? 'border-ju bg-ju text-white' : 'border-line bg-card'}`}>
              <p className={`m-0 text-[12px] font-bold ${now ? 'text-white/85' : 'text-muted'}`}>{p.age}세~</p>
              <p className="h-serif m-0 text-[22px] leading-tight font-black">{STEM_HANJA[p.pillar.heavenlyStem]}{BRANCH_HANJA[p.pillar.earthlyBranch]}</p>
              <p className="m-0 text-[13px] font-semibold">{p.korean}</p>
              {now && <p className="m-0 text-[11px] font-extrabold">지금</p>}
            </li>
          );
        })}
      </ol>
    </article>
  );
}
