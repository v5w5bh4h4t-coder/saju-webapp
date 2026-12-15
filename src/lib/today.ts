/**
 * '오늘' 날짜 관리 — 오늘의 운세·별자리 한 줄·이번 주 행운 번호의 기준.
 * 기기의 현지 시각 자정에 날짜가 바뀐다. 탭을 켜 둔 채 자정을 넘겨도 다시 계산되도록
 * 다음 자정에 타이머를 걸고, 잠자기·백그라운드로 타이머가 밀린 경우를 위해
 * 화면에 다시 돌아올 때(visibilitychange·focus)도 날짜를 확인한다.
 */
import { useEffect, useState } from 'react';

/** 현지 날짜 키 YYYY-MM-DD */
export function dateKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** now에서 다음 현지 자정까지 남은 ms (서머타임이 있는 지역도 달력 기준으로 계산) */
export function msUntilNextMidnight(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return next.getTime() - now.getTime();
}

/** 오늘 날짜. 자정이 지나면 새 Date로 바뀐다 (같은 날 안에서는 같은 객체를 유지) */
export function useToday(): Date {
  const [date, setDate] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      const now = new Date();
      setDate((prev) => (dateKeyOf(prev) === dateKeyOf(now) ? prev : now));
    };
    const schedule = () => {
      clearTimeout(timer);
      // 자정 직후 1초 여유를 두고 확인한 뒤 다음 자정을 다시 예약
      timer = setTimeout(() => { check(); schedule(); }, msUntilNextMidnight(new Date()) + 1000);
    };
    const onWake = () => {
      if (document.visibilityState === 'hidden') return;
      check();
      schedule();
    };
    schedule();
    document.addEventListener('visibilitychange', onWake);
    window.addEventListener('focus', onWake);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onWake);
      window.removeEventListener('focus', onWake);
    };
  }, []);
  return date;
}

/**
 * 신년운세 카운트다운 — 해당 연도 1월 1일(현지 자정)까지 남은 날수.
 * 1월 1일 당일부터는 0 이하 → 지난 것으로 본다.
 */
export function daysUntilNewYear(today: Date, year: number): number {
  const a = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const b = Date.UTC(year, 0, 1);
  return Math.round((b - a) / 86400000);
}
