import { DAILY_SECTIONS, type DailyFortune } from '../lib/daily';

/** 오늘 점수 아래: 총운 카드 + 분야별 카드(접기/펼치기, 첫 번째만 펼침) */
export function DailyFortuneCards({ tenGod, fortune }: { tenGod: string; fortune: DailyFortune }) {
  return (
    <div className="mt-3 grid gap-3" key={tenGod}>
      <article className="card" aria-labelledby="daily-total-title">
        <p className="kicker m-0">오늘의 총운 · {tenGod}의 날</p>
        <h2 id="daily-total-title" className="m-0 mt-1 text-[24px] leading-snug font-extrabold tracking-[-0.03em] sm:text-[28px]">
          {fortune.headline}
        </h2>
        <p className="m-0 mt-3 text-[17px] leading-[1.75] text-ink-2">{fortune.total}</p>
      </article>

      <div className="card !p-0" role="group" aria-label="분야별 오늘의 운세">
        {DAILY_SECTIONS.map(([key, title], i) => (
          <details key={key} open={i === 0} className="daily-item group border-line not-first:border-t">
            <summary className="flex min-h-[60px] cursor-pointer items-center gap-3 px-5 py-4 sm:px-7">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-ju" aria-hidden />
              <span className="flex-1 text-[18px] font-extrabold tracking-[-0.02em]">{title}</span>
              <svg className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="none" aria-hidden>
                <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <p className="m-0 px-5 pb-5 text-[16.5px] leading-[1.75] text-ink-2 sm:px-7 sm:pl-[50px]">{fortune[key]}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
