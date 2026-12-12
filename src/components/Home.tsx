import { useState } from 'react';
import { MODE_NAME, NEW_YEAR, href } from '../config';
import type { Mode } from '../lib/match';
import { LOTTO_DISCLAIMER, ballTone, luckyNumbers } from '../lib/lotto';
import type { SajuResult } from '../lib/saju';
import { shareOrCopy, xIntentUrl } from '../lib/share';
import { SIGNS, signOf, todayZodiacLine, zodiacPath } from '../lib/zodiac';
import { dateKeyOf } from './TodayHero';
import { SectionHead } from './ui';

export const MODE_DESC: Record<Mode, string> = {
  A: '돌려 말하지 않고, 조심할 점과 현실적인 해결책까지',
  B: '같은 사주를 강점으로 읽고, 지금 할 수 있는 작은 행동까지',
};

/** 입구 카드 2개 — 처음부터 하나를 골라 들어간다 */
export function ModeEntryCards({ onPick, heading = true }: { onPick: (m: Mode) => void; heading?: boolean }) {
  return (
    <section aria-labelledby="entry-title" className="py-6">
      {heading && <SectionHead kicker="내 사주 보기" title="어떤 말투로 들을까요?" id="entry-title" desc="같은 사주를 두 가지로 풀어요. 하나 골라 들어가고, 결과 맨 아래에서 반대 버전도 볼 수 있어요." />}
      {!heading && <h2 id="entry-title" className="sr-only">풀이 방식 고르기</h2>}
      <div className="grid gap-3 sm:grid-cols-2">
        {(['A', 'B'] as const).map((m) => {
          const a = m === 'A';
          return (
            <button key={m} type="button" onClick={() => onPick(m)}
              className={`group flex min-h-[148px] flex-col items-start rounded-[24px] p-6 text-left text-white transition hover:-translate-y-0.5 active:scale-[.99] ${a ? 'bg-ju shadow-[0_14px_30px_-16px_rgba(240,68,56,.9)]' : 'bg-cheong shadow-[0_14px_30px_-16px_rgba(18,160,114,.9)]'}`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20" aria-hidden>
                {a ? (
                  <svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 19.5s-7-4.3-7-9.3A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.2c0 5-7 9.3-7 9.3z" fill="#fff" /></svg>
                )}
              </span>
              <span className="mt-4 text-[23px] font-extrabold tracking-[-0.03em]">{MODE_NAME[m]}</span>
              <span className="mt-1 text-[15px] font-medium text-white/90">{MODE_DESC[m]}</span>
              <span className="mt-auto pt-3 text-[15px] font-bold">시작하기 →</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** 오늘의 별자리 카드 — 생월·생일만 있으면 된다 */
export function ZodiacTodayCard({ result, date }: { result: SajuResult | null; date: Date }) {
  const [mo, setMo] = useState('');
  const [d, setD] = useState('');
  const fromBirth = result?.full?.solar;
  const m = fromBirth?.month ?? Number(mo), day = fromBirth?.day ?? Number(d);
  const valid = m >= 1 && m <= 12 && day >= 1 && day <= 31;
  const sign = valid ? signOf(m, day) : null;
  const opt = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

  return (
    <section aria-labelledby="zodiac-today" className="py-3">
      <div className="card">
        <SectionHead kicker="오늘의 별자리" title={sign ? `${sign.name}의 오늘` : '오늘의 별자리 한 줄'} id="zodiac-today"
          desc={sign ? `${sign.dates} · ${sign.element}의 별자리` : '생월·생일만 고르면 돼요.'} />
        {!fromBirth && (
          <div className="mb-4 grid grid-cols-2 gap-2">
            <label><span className="sr-only">생월</span>
              <select className="field" value={mo} onChange={(e) => setMo(e.target.value)}>
                <option value="">월</option>{opt(12).map((n) => <option key={n} value={n}>{n}월</option>)}
              </select>
            </label>
            <label><span className="sr-only">생일</span>
              <select className="field" value={d} onChange={(e) => setD(e.target.value)}>
                <option value="">일</option>{opt(31).map((n) => <option key={n} value={n}>{n}일</option>)}
              </select>
            </label>
          </div>
        )}
        {sign ? (
          <div className="flex gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-paper-2 text-[34px]" aria-hidden>{sign.symbol}</span>
            <div className="min-w-0">
              <p className="m-0 text-[18px] leading-relaxed font-semibold">{todayZodiacLine(sign, dateKeyOf(date))}</p>
              <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0 text-[14px]">
                <li className="tag bg-ju-soft px-3 py-1 text-ju-deep">행운 색 · {sign.lucky.color}</li>
                <li className="tag bg-hwang-soft px-3 py-1 text-[#a16207]">행운 숫자 · {sign.lucky.number}</li>
                <li className="tag bg-paper-2 px-3 py-1 text-ink-2">{sign.lucky.day}</li>
              </ul>
              <a href={href(zodiacPath(sign))} className="mt-3 inline-block text-[15px] font-bold text-ink no-underline">{sign.name} 운세·성격·궁합 보기 →</a>
            </div>
          </div>
        ) : (
          <ul className="no-scrollbar -mx-5 m-0 flex list-none gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
            {SIGNS.map((s) => (
              <li key={s.id} className="shrink-0">
                <a href={href(zodiacPath(s))} className="chip w-full justify-center gap-1 no-underline"><span aria-hidden>{s.symbol}</span>{s.name}</a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** 이번 주 행운 번호 — 재미용 */
export function LottoCard({ result, date, toast }: { result: SajuResult | null; date: Date; toast: (m: string) => void }) {
  const lotto = result ? luckyNumbers(result, date) : null;
  const shareText = lotto ? `이번 주 내 행운 번호는 ${lotto.numbers.join(', ')} 🍀 (재미로 보는 번호예요) #양면사주 #행운번호` : '';
  const pageUrl = typeof location !== 'undefined' ? location.origin + href('') : '';
  return (
    <section aria-labelledby="lotto-title" className="py-3">
      <div className="card">
        <SectionHead kicker="이번 주 행운 번호" title={lotto ? `${result!.ilju}일주의 이번 주 번호` : '내 생년월일로 뽑는 행운 번호'} id="lotto-title"
          desc={lotto ? `${lotto.week} 주간 · 매주 월요일에 바뀌어요` : '위에서 생년월일을 넣으면 일주·오행으로 6개 번호를 골라 드려요.'} />
        <ol className="m-0 flex list-none flex-wrap justify-center gap-2 p-0 sm:gap-3" aria-label="행운 번호">
          {(lotto?.numbers ?? [0, 0, 0, 0, 0, 0]).map((n, i) => (
            <li key={i} className={n ? `ball ${ballTone(n)}` : 'ball bg-paper-2 !text-muted !shadow-none'}>{n || '?'}</li>
          ))}
        </ol>
        {lotto && (
          <div className="mt-5 grid grid-cols-2 gap-2">
            <a className="btn bg-ink text-white" href={xIntentUrl(shareText, pageUrl)} target="_blank" rel="noopener noreferrer">X 공유</a>
            <button type="button" className="btn bg-[#fee500] text-[#191919]" onClick={() => shareOrCopy('이번 주 행운 번호', shareText, toast, pageUrl)}>카톡 공유</button>
          </div>
        )}
        <p className="m-0 mt-3 text-center text-[13px] text-muted">{LOTTO_DISCLAIMER}</p>
      </div>
    </section>
  );
}

const FREE: { path: string; title: string; sub: string; icon: string; tone: string }[] = [
  { path: 'gunghap/', title: '궁합 무료로 보기', sub: '두 사람 일주로 보는 궁합 점수', icon: '💞', tone: 'bg-love-soft' },
  { path: 'dream/', title: '꿈해몽 사전', sub: '동물·돈·사람… 상징어로 찾는 꿈풀이', icon: '🌙', tone: 'bg-paper-2' },
  { path: `${NEW_YEAR}/`, title: `${NEW_YEAR} 신년운세`, sub: '정미년, 내 한 해는 어떨까?', icon: '🎍', tone: 'bg-ju-soft' },
  { path: 'tti/', title: '띠별 운세', sub: `12띠와 ${NEW_YEAR} 정미년의 관계`, icon: '🐑', tone: 'bg-hwang-soft' },
  { path: 'zodiac/', title: '별자리 운세', sub: '12별자리 성격·궁합', icon: '⭐', tone: 'bg-teal-soft' },
  { path: 'ilju/', title: '60일주 도감', sub: '갑자부터 계해까지 일주 풀이', icon: '📖', tone: 'bg-cheong-soft' },
];

/** 무료 풀이 / 추천 콘텐츠 */
export function FreeSection() {
  return (
    <section id="sec-free" aria-labelledby="free-title" className="py-6">
      <SectionHead kicker="전부 무료" title="무료 풀이" id="free-title" />
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-3">
        {FREE.map((f) => (
          <li key={f.path}>
            <a href={href(f.path)} className="card flex h-full flex-col !p-5 text-ink no-underline transition hover:-translate-y-0.5">
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-[26px] ${f.tone}`} aria-hidden>{f.icon}</span>
              <span className="mt-3 text-[17px] leading-snug font-bold">{f.title}</span>
              <span className="mt-1 text-[14px] leading-snug text-muted">{f.sub}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
