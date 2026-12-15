import { useRef, useState, type FormEvent } from 'react';
import { HOUR_OPTIONS } from '../lib/constants';
import { calculateSaju, InputError, type BirthInput, type Calendar, type Gender, type SajuResult } from '../lib/saju';
import { SectionHead } from './ui';

/**
 * 입력 폼 — 명세 3.1. 입력값은 메모리(React 상태)에만 있고 저장·전송하지 않는다.
 * compact: 생년월일만 받는 짧은 폼 (홈의 오늘 점수용). bare: 카드 테두리·제목 없이 폼만.
 */
export function SajuForm({
  onResult, title = '내 사주 보기', submitLabel = '내 사주 보기', id = 'sec-input', initial, compact = false, bare = false,
  desc = '생년월일은 이 브라우저 안에서만 계산하고, 어디에도 보내거나 저장하지 않아요.', kicker = '무료 · 가입 없음',
}: {
  onResult: (r: SajuResult, input: BirthInput) => void; title?: string; submitLabel?: string; id?: string;
  initial?: BirthInput | null; compact?: boolean; bare?: boolean; desc?: string; kicker?: string;
}) {
  const [y, setY] = useState(initial ? String(initial.year) : '');
  const [mo, setMo] = useState(initial ? String(initial.month) : '');
  const [d, setD] = useState(initial ? String(initial.day) : '');
  const [calendar, setCalendar] = useState<Calendar>(initial?.calendar ?? 'solar');
  const [leap, setLeap] = useState(initial?.leap ?? false);
  const [hour, setHour] = useState(initial?.hour ?? 'unknown');
  const [gender, setGender] = useState<Gender>(initial?.gender ?? 'none');
  const [error, setError] = useState<string | null>(null);
  const moRef = useRef<HTMLInputElement>(null);
  const dRef = useRef<HTMLInputElement>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const msg = checkDate(y, mo, d);
    if (msg) {
      setError(msg);
      return;
    }
    const input: BirthInput = {
      year: Number(y), month: Number(mo), day: Number(d), calendar, leap: calendar === 'lunar' && leap, hour, gender,
    };
    try {
      onResult(calculateSaju(input), input);
    } catch (err) {
      setError(err instanceof InputError ? err.message : '날짜를 확인해 주세요.');
    }
  }

  // 빈칸일 때 예시(placeholder)는 연한 회색·보통 굵기라 입력값과 헷갈리지 않는다
  // 칸이 좁아도 '예) 10'이 잘리지 않게 좌우 여백을 줄이고 예시 글자는 조금 작게
  const numField = 'field px-2 text-center text-[19px] font-bold tabular-nums placeholder:text-[15px] placeholder:font-medium placeholder:text-[#b0b8c1]';
  const digits = (v: string, n: number) => v.replace(/\D/g, '').slice(0, n);
  const numCls = compact ? `${numField} min-h-[48px] sm:min-h-[56px]` : numField;

  const form = (
        <form id={bare ? id : undefined} onSubmit={submit} noValidate className={compact ? 'grid gap-2.5 sm:gap-3' : 'grid gap-6'}>
          <div className="grid gap-2">
            <span id={`${id}-date-label`} className={compact ? 'sr-only' : 'text-[15px] font-bold'}>생년월일</span>
            {/* 홈(compact) 모바일은 칸 높이를 조금 줄여 첫 화면에 양면 카드까지 보이게 */}
            <div className={`seg ${compact ? '[&>button]:min-h-[42px] sm:[&>button]:min-h-[48px]' : ''}`} role="group" aria-label="양력 또는 음력">
              <button type="button" aria-pressed={calendar === 'solar'} onClick={() => setCalendar('solar')}>양력</button>
              <button type="button" aria-pressed={calendar === 'lunar'} onClick={() => setCalendar('lunar')}>음력</button>
            </div>
            <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2" role="group" aria-labelledby={`${id}-date-label`} aria-describedby={`${id}-date-help`}>
              <label className="grid gap-1">
                <span className="text-[13px] font-bold text-muted">연<span className="sr-only">(태어난 연도 4자리)</span></span>
                <input className={numCls} inputMode="numeric" pattern="[0-9]*" autoComplete="off" placeholder="예) 1992" value={y} maxLength={4}
                  aria-invalid={error ? true : undefined}
                  onChange={(e) => { const v = digits(e.target.value, 4); setY(v); if (v.length === 4 && v !== y) moRef.current?.focus(); }} />
              </label>
              <label className="grid gap-1">
                <span className="text-[13px] font-bold text-muted">월<span className="sr-only">(1~12)</span></span>
                <input ref={moRef} className={numCls} inputMode="numeric" pattern="[0-9]*" autoComplete="off" placeholder="예) 10" value={mo} maxLength={2}
                  aria-invalid={error ? true : undefined}
                  onChange={(e) => { const v = digits(e.target.value, 2); setMo(v); if (v !== mo && monthDone(v)) dRef.current?.focus(); }} />
              </label>
              <label className="grid gap-1">
                <span className="text-[13px] font-bold text-muted">일<span className="sr-only">(1~31)</span></span>
                <input ref={dRef} className={numCls} inputMode="numeric" pattern="[0-9]*" autoComplete="off" placeholder="예) 24" value={d} maxLength={2}
                  aria-invalid={error ? true : undefined}
                  onChange={(e) => setD(digits(e.target.value, 2))} />
              </label>
            </div>
            <p id={`${id}-date-help`} className={compact ? 'sr-only' : 'm-0 text-[13px] text-muted'}>
              {calendar === 'lunar' ? '음력 날짜 그대로 선택하세요. 윤달이면 아래에 체크해 주세요.' : '1900년 이후 날짜를 선택하세요.'}
            </p>
            {calendar === 'lunar' && (
              <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-2xl bg-paper-2 px-4 text-[16px] font-semibold">
                <input type="checkbox" className="h-5 w-5 accent-[var(--color-ju)]" checked={leap} onChange={(e) => setLeap(e.target.checked)} />
                윤달이에요
              </label>
            )}
          </div>

          {!compact && <>
          <div className="grid gap-2">
            <label htmlFor={`${id}-hour`} className="text-[15px] font-bold">태어난 시간</label>
            <select id={`${id}-hour`} className="field appearance-none" value={hour} onChange={(e) => setHour(e.target.value)}>
              <option value="unknown">모름 — 시주 없이 일주 중심으로 보기</option>
              {HOUR_OPTIONS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
            </select>
          </div>

          <div className="grid gap-2">
            <span id={`${id}-gender-label`} className="text-[15px] font-bold">성별 <small className="font-medium text-muted">(대운 순행·역행 판단에만 사용)</small></span>
            <div className="seg" role="group" aria-labelledby={`${id}-gender-label`}>
              {([['male', '남성'], ['female', '여성'], ['none', '선택 안 함']] as const).map(([v, l]) => (
                <button key={v} type="button" aria-pressed={gender === v} onClick={() => setGender(v)}>{l}</button>
              ))}
            </div>
          </div>
          </>}

          {error && (
            <p role="alert" className="m-0 rounded-2xl border border-ju/30 bg-ju-soft px-4 py-3 text-[15px] font-semibold text-ju-deep">
              {error}
            </p>
          )}

          <button type="submit" className={`btn-primary w-full text-[18px] ${compact ? 'min-h-[50px] sm:min-h-[56px]' : ''}`}>{submitLabel}</button>
        </form>
  );
  if (bare) return form;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-4">
      <div className="card lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:!p-10">
        <div>
          <SectionHead kicker={kicker} title={title} desc={desc} />
          <h2 id={`${id}-title`} className="sr-only">생년월일 입력</h2>
        </div>
        {form}
      </div>
    </section>
  );
}

/** 월 칸이 다 찼는지: 두 자리, 또는 2~9처럼 한 자리로 끝나는 달 */
export function monthDone(v: string): boolean {
  return v.length === 2 || /^[2-9]$/.test(v);
}

/** 생년월일 칸 검사 — 문제가 있으면 안내 문구, 없으면 null */
export function checkDate(y: string, mo: string, d: string): string | null {
  if (!y || !mo || !d) return '생년월일을 모두 입력해 주세요. 예: 1992년 10월 24일';
  if (!/^\d{4}$/.test(y)) return '연도는 4자리로 입력해 주세요. 예: 1992';
  const m = Number(mo), day = Number(d);
  if (!(m >= 1 && m <= 12)) return '월은 1부터 12 사이로 입력해 주세요.';
  if (!(day >= 1 && day <= 31)) return '일은 1부터 31 사이로 입력해 주세요.';
  return null;
}
