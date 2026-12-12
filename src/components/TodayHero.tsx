import { BRANCH_HANJA, STEM_HANJA } from '../lib/constants';
import { tenGodBody, todayReading, type Mode } from '../lib/match';
import type { SajuResult, TodayPillar } from '../lib/saju';
import { computeTodayScore } from '../lib/score';
import { ElementChip } from './ui';

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

export function dateKeyOf(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** 점신식 첫 화면: 오늘의 운세 + 오늘 점수 크게 */
export function TodayHero({
  today, date, result, mode, onStart, onSeeResult,
}: {
  today: TodayPillar; date: Date; result: SajuResult | null; mode: Mode;
  onStart: () => void; onSeeResult: () => void;
}) {
  const score = result ? computeTodayScore(result, today, dateKeyOf(date)) : null;
  const tr = result ? todayReading(result, today) : null;
  const dateLabel = `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 ${WEEK[date.getDay()]}요일`;

  return (
    <section id="sec-today" className="pt-5 pb-2" aria-labelledby="today-title">
      <div className="card relative overflow-hidden !p-0">
        {/* 단청 띠 */}
        <div className="flex h-2" aria-hidden>
          <span className="flex-1 bg-ju" /><span className="flex-1 bg-hwang" /><span className="flex-1 bg-cheong" />
          <span className="flex-1 bg-nam" /><span className="flex-1 bg-ju" />
        </div>
        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="kicker m-0">오늘의 운세</p>
              <h1 id="today-title" className="h-serif m-0 mt-1 text-[26px] leading-tight font-black sm:text-[32px]">
                {dateLabel}
              </h1>
              <p className="m-0 mt-2 flex flex-wrap items-center gap-2 text-[15px] text-ink-2">
                <span>오늘의 일진</span>
                <b className="h-serif text-[18px]">{STEM_HANJA[today.stem]}{BRANCH_HANJA[today.branch]}</b>
                <span className="font-semibold">{today.code}일</span>
                <ElementChip el={today.stemElement} />
                <ElementChip el={today.branchElement} />
              </p>
            </div>
          </div>

          <div className="mt-5 grid items-center gap-5 sm:grid-cols-[auto_1fr]">
            <ScoreDial value={score?.value ?? null} />
            <div>
              {result && score && tr ? (
                <>
                  <p className="m-0 text-[15px] font-semibold text-muted">
                    {result.ilju}일주 · 오늘은 <b className="text-ink">{tr.tenGod}</b>의 기운이 들어오는 날
                  </p>
                  <p className="m-0 mt-1.5 text-[18px] leading-relaxed font-semibold">
                    {tenGodBody(tr.tenGod, mode)}
                  </p>
                  <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
                    {score.basis.map((b) => (
                      <li key={b} className="tag bg-paper-2 text-ink-2">{b}</li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" className="btn-primary" onClick={onSeeResult}>내 사주 풀이 보기</button>
                    <button type="button" className="btn-ghost" onClick={onStart}>다른 생년월일로</button>
                  </div>
                </>
              ) : (
                <>
                  <p className="h-serif m-0 text-[22px] leading-snug font-black">
                    오늘, 내 점수는 몇 점일까?
                  </p>
                  <p className="m-0 mt-1.5 text-[16px] text-ink-2">
                    생년월일만 넣으면 오늘 일진과 내 일간의 관계로 오늘 점수를 계산해요. 가입 없이, 서버 전송 없이 10초면 끝.
                  </p>
                  <button type="button" className="btn-primary mt-4 w-full sm:w-auto" onClick={onStart}>
                    무료로 오늘 점수 보기
                  </button>
                </>
              )}
            </div>
          </div>
          <p className="m-0 mt-4 text-[13px] text-muted">
            오늘 점수는 일진과 사주 원국의 관계를 수치로 옮긴 <b>참고용</b> 지표예요. 하루를 단정하지 않아요.
          </p>
        </div>
      </div>
    </section>
  );
}

export function ScoreDial({ value, size = 148 }: { value: number | null; size?: number }) {
  const r = 58;
  const c = 2 * Math.PI * r;
  const pct = value == null ? 0 : (value - 50) / 50; // 60~99 → 0.2~0.98
  return (
    <div className="relative mx-auto shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 140 140" width={size} height={size} aria-hidden>
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--color-paper-2)" strokeWidth="12" />
        {value != null && <circle
          cx="70" cy="70" r={r} fill="none" stroke="var(--color-ju)" strokeWidth="12" strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dasharray .8s ease' }}
        />}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="h-serif text-[46px] leading-none font-black" aria-label={value == null ? '점수 미계산' : `오늘 점수 ${value}점`}>
          {value ?? '?'}
        </span>
        <span className="mt-1 text-[13px] font-bold text-muted">{value == null ? '오늘 점수' : '점 / 100'}</span>
      </div>
    </div>
  );
}
