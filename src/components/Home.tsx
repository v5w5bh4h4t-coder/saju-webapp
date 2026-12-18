import { useState } from 'react';
import { Mascot } from './Mascot';
import { MODE_NAME, NEW_YEAR, href } from '../config';
import type { Mode } from '../lib/match';
import { LOTTO_DISCLAIMER, ballTone, luckyNumbers } from '../lib/lotto';
import type { SajuResult } from '../lib/saju';
import { SITE_TAG, sharePageUrl, shareOrCopy, xIntentUrl } from '../lib/share';
import { SIGNS, signOf, todayZodiacLine, zodiacPath } from '../lib/zodiac';
import { dateKeyOf, daysUntilNewYear } from '../lib/today';
import { SectionHead } from './ui';

export const MODE_DESC: Record<Mode, string> = {
  A: '돌려 말하지 않고, 조심할 점과 현실적인 해결책까지',
  B: '같은 사주를 강점으로 읽고, 지금 할 수 있는 작은 행동까지',
};

/** 생년월일을 넣기 전에 보여 주는 같은 문장의 두 버전 */
export const MODE_EXAMPLE: Record<Mode, string> = {
  A: '오늘은 돈 새는 날이에요. 충동구매는 참으세요.',
  B: '오늘은 아끼는 선택이 빛나는 날이에요.',
};

/**
 * 양면 카드 2개 — 같은 문장을 정통 직설 / 내편 응원으로 나란히 보여 주고, 누르면 그 말투로 사주 입력으로 간다.
 * examples: 생년월일을 넣었으면 내 오늘 풀이 두 버전, 아니면 예시 문장
 */
export function ModeEntryCards({ onPick, heading = true, examples = MODE_EXAMPLE, lead = '같은 문장도 말투에 따라 이렇게 달라요.' }: {
  onPick: (m: Mode) => void; heading?: boolean; examples?: Record<Mode, string>; lead?: string;
}) {
  return (
    <section aria-labelledby="entry-title" className={heading ? 'pt-2.5 pb-4 sm:py-4' : 'py-4'} id="sec-modes">
      {/* 모바일은 제목만 짧게 — 오늘 점수 카드 아래 첫 화면 안에 두 카드가 들어오게 */}
      {heading && (
        <header className="mb-2 sm:mb-5" id="entry-title">
          <p className="kicker m-0 hidden sm:block">한 사주, 두 가지 풀이</p>
          <h2 className="m-0 text-[20px] leading-snug font-extrabold tracking-[-0.03em] sm:mt-1 sm:text-[28px]">어떤 말투로 들을까요?</h2>
          <p className="m-0 mt-1.5 hidden text-[15px] text-muted sm:block">{lead} 마음에 드는 쪽을 누르면 그 말투로 사주를 봐요. 결과 맨 아래에서 반대 버전도 볼 수 있어요.</p>
        </header>
      )}
      {!heading && <h2 id="entry-title" className="sr-only">풀이 방식 고르기</h2>}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {(['A', 'B'] as const).map((m) => {
          const a = m === 'A';
          return (
            <button key={m} type="button" onClick={() => onPick(m)} data-mode={m}
              aria-label={`${MODE_NAME[m]}로 사주 보기. 예시: ${examples[m]}`}
              className={`group flex min-w-0 flex-col items-stretch rounded-[22px] p-3 text-left text-white transition hover:-translate-y-0.5 active:scale-[.99] sm:rounded-[24px] sm:p-6 ${a ? 'bg-ju-deep shadow-[0_14px_30px_-16px_rgba(240,68,56,.9)]' : 'bg-cheong-deep shadow-[0_14px_30px_-16px_rgba(18,160,114,.9)]'}`}>
              <span className="flex items-center gap-2 sm:gap-3">
                {/* 같은 색 배경에 캐릭터가 묻히지 않게 흰 동그라미 위에 올린다 */}
                <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-white shadow-[0_6px_16px_-8px_rgba(0,0,0,.35)] transition group-hover:scale-105 sm:h-[72px] sm:w-[72px]" aria-hidden>
                  <Mascot mode={m} size={60} className="h-[25px] w-[25px] sm:h-[60px] sm:w-[60px]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] leading-tight font-extrabold tracking-[-0.04em] whitespace-nowrap sm:text-[22px] sm:tracking-[-0.03em]">{MODE_NAME[m]}</span>
                  <span className="mt-0.5 hidden text-[14px] font-medium text-white/90 sm:block">{MODE_DESC[m]}</span>
                </span>
              </span>
              <span className={`mt-2.5 block flex-1 rounded-2xl bg-white px-2.5 py-2 text-[14.5px] leading-snug font-bold sm:mt-4 sm:px-4 sm:py-3.5 sm:text-[17px] ${a ? 'text-ju-deep' : 'text-cheong-deep'}`}>
                &ldquo;{examples[m]}&rdquo;
              </span>
              <span className="mt-2.5 text-[14px] font-bold whitespace-nowrap sm:mt-3 sm:text-[15px]">이 말투로 사주 보기 →</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/**
 * 홈 맨 위 신년운세 배너 — 기존 신년운세 페이지로 간다.
 * 1월 1일 전에는 'D-남은 일수', 1월 1일부터는 '보러 가기'. 날짜는 기기 현지 날짜 기준(자정에 바뀜).
 */
export function NewYearBanner({ date }: { date: Date }) {
  const left = daysUntilNewYear(date, NEW_YEAR);
  const after = left <= 0;
  const badge = after ? `${NEW_YEAR} 신년운세 보러 가기` : `신년운세까지 D-${left}`;
  // 새해가 되면 '미리 보기'가 어색해서 제목도 짧게 (배지와 한 줄에 들어가게)
  const title = after ? `${NEW_YEAR}년 내 운세` : `${NEW_YEAR}년 내 운세, 미리 보기`;
  return (
    <div className="pt-2.5 sm:pt-6">
      <a href={href(`${NEW_YEAR}/`)} id="newyear-banner"
        className="flex min-h-[46px] flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-ju/25 bg-white py-2 pr-2.5 pl-3.5 text-ink no-underline shadow-[0_2px_14px_-6px_rgba(240,68,56,.35)] transition hover:-translate-y-0.5 hover:border-ju/50 sm:min-h-[60px] sm:px-6">
        <span className="hidden h-2 w-2 shrink-0 rounded-full bg-ju sm:block" aria-hidden />
        {/* 제목은 한 덩어리로 — 좁으면 배지가 다음 줄로 내려간다 */}
        <span className={`flex-1 leading-tight font-extrabold tracking-[-0.04em] text-[15px] whitespace-nowrap sm:text-[18px] sm:tracking-[-0.03em]`}>{title}</span>
        <span className={`shrink-0 rounded-full bg-ju-soft py-1 font-bold whitespace-nowrap text-ju-deep px-2.5 text-[13px] sm:px-3 sm:text-[14px]`}>{badge}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" className="hidden shrink-0 text-muted sm:block" aria-hidden><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </a>
    </div>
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
  const shareText = lotto ? `이번 주 내 행운 번호는 ${lotto.numbers.join(', ')} 🍀 (재미로 보는 번호예요) ${SITE_TAG} #행운번호` : '';
  const pageUrl = sharePageUrl('');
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
  { path: 'tojeong/', title: `${NEW_YEAR} 토정비결`, sub: '생년월일로 뽑는 올해 괘와 달마다 운세', icon: '📜', tone: 'bg-hwang-soft' },
  { path: 'samjae/', title: '내 삼재 확인', sub: '들삼재·눌삼재·날삼재, 올해 나는?', icon: '🧿', tone: 'bg-teal-soft' },
  { path: 'gunghap/', title: '궁합 무료로 보기', sub: '두 사람 일주로 보는 궁합 점수', icon: '💞', tone: 'bg-love-soft' },
  { path: 'tarot/', title: '오늘의 타로', sub: '카드 한 장으로 보는 오늘의 흐름', icon: '🃏', tone: 'bg-teal-soft' },
  { path: 'dream/', title: '꿈해몽 사전', sub: '동물·돈·사람… 상징어로 찾는 꿈풀이', icon: '🌙', tone: 'bg-paper-2' },
  { path: `${NEW_YEAR}/`, title: `${NEW_YEAR} 신년운세`, sub: '정미년, 내 한 해는 어떨까?', icon: '🎍', tone: 'bg-ju-soft' },
  { path: 'tti/', title: '띠별 운세', sub: `12띠와 ${NEW_YEAR} 정미년의 관계`, icon: '🐑', tone: 'bg-hwang-soft' },
  { path: 'zodiac/', title: '별자리 운세', sub: '12별자리 성격·궁합과 오늘의 한 줄', icon: '⭐', tone: 'bg-love-soft' },
  { path: 'ilju/', title: '60일주 도감', sub: '갑자부터 계해까지 일주 풀이', icon: '📖', tone: 'bg-cheong-soft' },
  { path: 'columns/', title: '사주 칼럼', sub: '사주 기초부터 삼재·꿈해몽까지', icon: '✍️', tone: 'bg-paper-2' },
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
