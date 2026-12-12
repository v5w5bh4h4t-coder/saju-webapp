import { useState, type FormEvent } from 'react';
import { HOUR_OPTIONS } from '../lib/constants';
import { calculateSaju, InputError, type BirthInput, type Calendar, type Gender, type SajuResult } from '../lib/saju';
import { SectionHead } from './ui';

/** 입력 폼 — 명세 3.1. 입력값은 컴포넌트 상태에만 있고 저장·전송하지 않는다. */
export function SajuForm({ onResult, title = '내 사주 보기', submitLabel = '내 사주 보기', id = 'sec-input' }: {
  onResult: (r: SajuResult) => void; title?: string; submitLabel?: string; id?: string;
}) {
  const [y, setY] = useState('');
  const [mo, setMo] = useState('');
  const [d, setD] = useState('');
  const [calendar, setCalendar] = useState<Calendar>('solar');
  const [leap, setLeap] = useState(false);
  const [hour, setHour] = useState('unknown');
  const [gender, setGender] = useState<Gender>('none');
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{4}$/.test(y) || !mo || !d) {
      setError('생년월일을 모두 입력해 주세요. 예: 1992년 10월 24일');
      return;
    }
    const input: BirthInput = {
      year: Number(y), month: Number(mo), day: Number(d), calendar, leap: calendar === 'lunar' && leap, hour, gender,
    };
    try {
      onResult(calculateSaju(input));
    } catch (err) {
      setError(err instanceof InputError ? err.message : '날짜를 확인해 주세요.');
    }
  }

  const numField = 'field text-center text-[19px] font-bold tabular-nums';
  const digits = (v: string, n: number) => v.replace(/\D/g, '').slice(0, n);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-4">
      <div className="card">
        <SectionHead kicker="무료 · 가입 없음" title={title} desc="생년월일은 이 브라우저 안에서만 계산하고, 어디에도 보내거나 저장하지 않아요." />
        <h2 id={`${id}-title`} className="sr-only">생년월일 입력</h2>
        <form onSubmit={submit} noValidate className="grid gap-5">
          <div className="grid gap-2">
            <span id="date-label" className="text-[15px] font-bold">생년월일</span>
            <div className="seg" role="group" aria-label="양력 또는 음력">
              <button type="button" aria-pressed={calendar === 'solar'} onClick={() => setCalendar('solar')}>양력</button>
              <button type="button" aria-pressed={calendar === 'lunar'} onClick={() => setCalendar('lunar')}>음력</button>
            </div>
            <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2" role="group" aria-labelledby="date-label" aria-describedby="date-help">
              <label className="relative">
                <span className="sr-only">태어난 연도</span>
                <input className={numField} inputMode="numeric" autoComplete="off" placeholder="1992" value={y}
                  onChange={(e) => setY(digits(e.target.value, 4))} />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[14px] text-muted">년</span>
              </label>
              <label className="relative">
                <span className="sr-only">태어난 월</span>
                <input className={numField} inputMode="numeric" autoComplete="off" placeholder="10" value={mo}
                  onChange={(e) => setMo(digits(e.target.value, 2))} />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[14px] text-muted">월</span>
              </label>
              <label className="relative">
                <span className="sr-only">태어난 일</span>
                <input className={numField} inputMode="numeric" autoComplete="off" placeholder="24" value={d}
                  onChange={(e) => setD(digits(e.target.value, 2))} />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[14px] text-muted">일</span>
              </label>
            </div>
            <p id="date-help" className="m-0 text-[13px] text-muted">
              {calendar === 'lunar' ? '음력 날짜 그대로 선택하세요. 윤달이면 아래에 체크해 주세요.' : '1900년 이후 날짜를 선택하세요.'}
            </p>
            {calendar === 'lunar' && (
              <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-2xl border border-line bg-paper-2/50 px-4 text-[16px] font-semibold">
                <input type="checkbox" className="h-5 w-5 accent-[var(--color-ju)]" checked={leap} onChange={(e) => setLeap(e.target.checked)} />
                윤달이에요
              </label>
            )}
          </div>

          <div className="grid gap-2">
            <label htmlFor="in-hour" className="text-[15px] font-bold">태어난 시간</label>
            <select id="in-hour" className="field appearance-none" value={hour} onChange={(e) => setHour(e.target.value)}>
              <option value="unknown">모름 — 시주 없이 일주 중심으로 보기</option>
              {HOUR_OPTIONS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
            </select>
          </div>

          <div className="grid gap-2">
            <span id="gender-label" className="text-[15px] font-bold">성별 <small className="font-medium text-muted">(대운 순행·역행 판단에만 사용)</small></span>
            <div className="seg" role="group" aria-labelledby="gender-label">
              {([['male', '남성'], ['female', '여성'], ['none', '선택 안 함']] as const).map(([v, l]) => (
                <button key={v} type="button" aria-pressed={gender === v} onClick={() => setGender(v)}>{l}</button>
              ))}
            </div>
          </div>

          {error && (
            <p role="alert" className="m-0 rounded-2xl border border-ju/30 bg-ju-soft px-4 py-3 text-[15px] font-semibold text-ju-deep">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full text-[18px]">{submitLabel}</button>
        </form>
      </div>
    </section>
  );
}
