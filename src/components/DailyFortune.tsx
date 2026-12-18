import type { ReactNode } from 'react';
import type { TenGod } from 'manseryeok';
import { DAILY_DETAIL, type DailyDetail } from '../content/dailyDetail';
import { DAILY_DETAIL_B } from '../content/dailyDetailB';
import type { Mode } from '../lib/match';
import { DAILY_SECTIONS, type DailyFortune } from '../lib/daily';

/** 오늘 점수 아래: 총운 카드 + 분야별 카드(접기/펼치기, 첫 번째만 펼침)
 *  분야마다 지금 흐름 한 줄 · 이런 장면 · 조심할 점 · 실천 팁 하나 */
export function DailyFortuneCards({ tenGod, fortune, mode = 'A' }: { tenGod: string; fortune: DailyFortune; mode?: Mode }) {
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
        <p className={`m-0 px-5 pt-4 text-[13px] font-bold sm:px-7 ${mode === 'B' ? 'text-cheong-deep' : 'text-ju-deep'}`} data-daily-mode={mode}>
          분야별 오늘의 운세 · {mode === 'B' ? '내편 응원' : '정통 직설'} 말투
        </p>
        {DAILY_SECTIONS.map(([key, title], i) => (
          <Accordion key={key} title={title} open={i === 0}>
            <DetailBody tenGod={tenGod} k={key} fallback={fortune[key]} mode={mode} />
          </Accordion>
        ))}
      </div>
    </div>
  );
}


/** 접기/펼치기 한 줄 — 오늘의 운세·올해 총운이 같이 쓴다 */
export function Accordion({ title, open = false, dot = 'bg-ju', children, id }: { title: string; open?: boolean; dot?: string; children: ReactNode; id?: string }) {
  return (
    <details open={open} className="daily-item group border-line not-first:border-t" id={id}>
      <summary className="flex min-h-[60px] cursor-pointer items-center gap-3 px-5 py-4 sm:px-7">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} aria-hidden />
        <span className="flex-1 text-[18px] font-extrabold tracking-[-0.02em]">{title}</span>
        <svg className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="none" aria-hidden>
          <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      {children}
    </details>
  );
}

function DetailBody({ tenGod, k, fallback, mode }: { tenGod: string; k: (typeof DAILY_SECTIONS)[number][0]; fallback: string; mode: Mode }) {
  const d = (mode === 'B' ? DAILY_DETAIL_B : DAILY_DETAIL)[tenGod as TenGod]?.[k];
  if (!d) return <p className="m-0 px-5 pb-5 text-[16.5px] leading-[1.75] text-ink-2 sm:px-7 sm:pl-[50px]">{fallback}</p>;
  return <FieldDetail d={d} mode={mode} attr={k} tipLabel="오늘의 실천 팁" />;
}

/** 분야 하나: 지금 흐름 · 이런 장면 · 조심할 점 · 실천 팁 */
export function FieldDetail({ d, mode, attr, tipLabel, sceneLabel = '이런 장면이 생길 수 있어요' }: { d: DailyDetail; mode: Mode; attr: string; tipLabel: string; sceneLabel?: string }) {
  return (
    <div className="px-5 pb-5 sm:px-7 sm:pl-[50px]" data-daily-detail={attr}>
      <p className="m-0 text-[17.5px] leading-snug font-extrabold tracking-[-0.02em] text-ink">{d.flow}</p>
      <dl className="m-0 mt-3 grid gap-3">
        <div>
          <dt className="text-[14px] font-bold text-muted">{sceneLabel}</dt>
          <dd className="m-0 mt-0.5 text-[16.5px] leading-[1.75] text-ink-2">{d.scene}</dd>
        </div>
        <div>
          <dt className={`text-[14px] font-bold ${mode === 'B' ? 'text-cheong-deep' : 'text-ju-deep'}`}>{mode === 'B' ? '살짝 챙기면 좋은 점' : '조심할 점'}</dt>
          <dd className="m-0 mt-0.5 text-[16.5px] leading-[1.75] text-ink-2">{d.caution}</dd>
        </div>
        <div className="rounded-2xl bg-paper-2 px-4 py-3">
          <dt className="text-[14px] font-bold text-ink">{tipLabel}</dt>
          <dd className="m-0 mt-0.5 text-[16.5px] leading-[1.7] font-semibold text-ink">{d.tip}</dd>
        </div>
      </dl>
    </div>
  );
}
