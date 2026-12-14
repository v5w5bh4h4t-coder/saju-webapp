import { BRANCH_HANJA, STEM_HANJA } from '../lib/constants';
import { tenGodBody, todayReading, type Mode } from '../lib/match';
import type { BirthInput, SajuResult, TodayPillar } from '../lib/saju';
import { computeTodayScore } from '../lib/score';
import { todayFortune } from '../lib/daily';
import { DailyFortuneCards } from './DailyFortune';
import { SajuForm } from './SajuForm';
import { ElementChip } from './ui';
import { TodayShare } from './TodayShare';
import { MODE_NAME } from '../config';

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

import { dateKeyOf } from '../lib/today';

/** 홈 첫 화면: 오늘의 운세 + 오늘 점수 크게. 생년월일이 없으면 짧은 입력 폼을 같이 보여 준다. */
export function TodayHero({
  today, date, result, picked, ready, onBirth, onPickMode, onSeeSaju, onReset, toast,
}: {
  today: TodayPillar; date: Date; result: SajuResult | null;
  /** 홈에서 고른 말투 (안 골랐으면 null → 사주 페이지에서 말투 고르기 화면) */
  picked: Mode | null; ready: boolean;
  onBirth: (r: SajuResult, input: BirthInput) => void; onPickMode: (m: Mode) => void; onSeeSaju: () => void; onReset: () => void;
  toast: (m: string) => void;
}) {
  const mode: Mode = picked ?? 'A';
  const score = result ? computeTodayScore(result, today, dateKeyOf(date)) : null;
  const tr = result ? todayReading(result, today) : null;
  // 생년월일을 넣은 사람에게만: 오늘 일진 천간이 내 일간에게 어떤 십신인지로 고른 오늘의 운세
  const daily = result && ready ? todayFortune(result, today) : null;
  const dateLabel = `${date.getMonth() + 1}월 ${date.getDate()}일 ${WEEK[date.getDay()]}요일`;

  return (
    <section id="sec-today" className="pt-6 pb-2" aria-labelledby="today-title">
      <div className="card">
        <p className="kicker m-0">오늘의 운세</p>
        <h1 id="today-title" className="m-0 mt-1 text-[28px] leading-tight font-extrabold tracking-[-0.04em] sm:text-[34px]">
          {dateLabel}
        </h1>
        <p className="m-0 mt-2 flex flex-wrap items-center gap-2 text-[15px] text-ink-2">
          <span>오늘의 일진</span>
          <b className="text-ink">{today.code}일</b>
          <span className="text-muted">{STEM_HANJA[today.stem]}{BRANCH_HANJA[today.branch]}</span>
          <ElementChip el={today.stemElement} />
          <ElementChip el={today.branchElement} />
        </p>

        <div className="mt-6 grid items-center gap-6 sm:grid-cols-[auto_1fr]">
          <ScoreDial value={score?.value ?? null} label="오늘 점수" />
          <div>
            {result && score && tr && ready ? (
              <>
                <p className="m-0 text-[15px] font-semibold text-muted">
                  {result.ilju}일주 · 오늘은 <b className="text-ink">{tr.tenGod}</b>의 기운이 들어오는 날
                </p>
                <p className="m-0 mt-2 text-[19px] leading-relaxed font-semibold">{tenGodBody(tr.tenGod, mode)}</p>
                <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
                  {score.basis.map((b) => <li key={b} className="tag bg-paper-2 text-ink-2">{b}</li>)}
                </ul>
                <p id="hero-mode-label" className="m-0 mt-4 text-[14px] font-bold text-ink-2">어떤 말투로 볼까요?</p>
                <div className="seg mt-1.5" role="group" aria-labelledby="hero-mode-label">
                  {(['A', 'B'] as const).map((m) => (
                    <button key={m} type="button" aria-pressed={picked === m} onClick={() => onPickMode(m)} data-pick-mode={m}>{MODE_NAME[m]}</button>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn-primary" onClick={onSeeSaju} id="today-see-saju">{picked ? `${MODE_NAME[picked]}로 사주 보기` : '이 생년월일로 사주 보기'}</button>
                  <button type="button" className="btn-ghost" onClick={onReset}>다른 생년월일</button>
                </div>
              </>
            ) : result && !ready ? (
              <p role="status" className="m-0 flex items-center gap-3 text-[16px] font-semibold text-muted">
                <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-paper-2 border-t-ju" aria-hidden />
                오늘 풀이를 불러오는 중이에요
              </p>
            ) : (
              <>
                <p className="m-0 text-[22px] leading-snug font-extrabold tracking-[-0.03em]">오늘, 내 점수는 몇 점일까?</p>
                <p className="m-0 mt-1 mb-4 text-[15px] text-ink-2">생년월일만 넣으면 오늘 일진과 내 일간의 관계로 계산해요.</p>
                <SajuForm id="today-input" compact bare submitLabel="오늘 점수 보기" onResult={onBirth} />
              </>
            )}
          </div>
        </div>
        {result && score && tr && ready && (
          <TodayShare result={result} score={score.value} line={tenGodBody(tr.tenGod, mode)} mode={mode} dateLabel={dateLabel} toast={toast} />
        )}
      </div>
      {daily && <DailyFortuneCards tenGod={daily.tenGod} fortune={daily.fortune} />}
    </section>
  );
}

export function ScoreDial({ value, size = 156, label = '점수', color = 'var(--color-ju)' }: { value: number | null; size?: number; label?: string; color?: string }) {
  const r = 60;
  const c = 2 * Math.PI * r;
  const pct = value == null ? 0 : (value - 50) / 50; // 60~99 → 0.2~0.98
  return (
    <div className="relative mx-auto shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 140 140" width={size} height={size} aria-hidden>
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--color-paper-2)" strokeWidth="11" />
        {value != null && <circle
          cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="11" strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dasharray .8s ease' }}
        />}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[13px] font-bold text-muted">{label}</span>
        <span className="text-[50px] leading-none font-extrabold tracking-[-0.04em] tabular-nums" aria-label={value == null ? `${label} 미계산` : `${label} ${value}점`}>
          {value ?? '?'}
        </span>
        {value != null && <span className="mt-0.5 text-[13px] font-bold text-muted">/ 100</span>}
      </div>
    </div>
  );
}
