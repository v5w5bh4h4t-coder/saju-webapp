import type { ReactNode } from 'react';
import { Mascot } from './Mascot';
import { MODE_NAME, href } from '../config';
import { BRANCH_ANIMAL, BRANCH_HANJA, STEM_ELEMENT, STEM_HANJA } from '../lib/constants';
import { daeunReading, tenGodBody, type Mode, type Reading } from '../lib/match';
import type { SajuResult } from '../lib/saju';
import { cautionIndicator, iljuBaseScore, scoresForModeA, scoresForModeB, type ScoreItem } from '../lib/score';
import { signOf, zodiacPath } from '../lib/zodiac';
import { yearFortune } from '../lib/yearFortune';
import type { YearFieldKey } from '../content/yearFields';
import { Accordion, FieldDetail } from './DailyFortune';
import { ElementNotes, ElementPentagon, ElementRatio } from './FiveElements';
import { ShareCard } from './ShareCard';
import { shareCore } from '../lib/share';
import { ScoreDial } from './TodayHero';
import { AdSlot, ElementChip, SectionHead } from './ui';

interface Props {
  result: SajuResult;
  reading: Reading;
  mode: Mode;
  onFlip: () => void;
  onRetry: () => void;
  toast: (m: string) => void;
}

export const SCORE_BASIS_LINE = '오행 균형과 십신 배치, 지금 대운으로 계산한 참고용 점수예요.';

const BAR_COLOR: Record<ScoreItem['key'], string> = {
  total: 'var(--color-ink)', wealth: 'var(--color-hwang)', love: 'var(--color-love)', career: 'var(--color-teal)',
  strength: 'var(--color-cheong)', potential: 'var(--color-hwang)', resilience: 'var(--color-teal)',
};

/** 결과 맨 위 총평 — 모드 캐릭터, 종합 점수, 한 줄 총평(데이터의 shareLine) */
/** iljuOnly: 공유 링크로 들어와 일주만 아는 경우 — 일주만으로 본 점수라고 밝힌다 (공유 미리보기 이미지와 같은 값) */
export function SummaryCard({ ilju, mode, total, line, iljuOnly = false }: { ilju: string; mode: Mode; total: number | null; line: string; iljuOnly?: boolean }) {
  const A = mode === 'A';
  return (
    <article className="card mt-2" aria-labelledby="summary-title">
      <div className="flex items-center gap-4 sm:gap-6">
        <div className={`flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-full sm:h-[112px] sm:w-[112px] ${A ? 'bg-ju-soft' : 'bg-cheong-soft'}`}>
          <Mascot mode={mode} size={96} className="h-[78px] w-[78px] sm:h-[96px] sm:w-[96px]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className={`m-0 text-[14px] font-bold ${A ? 'text-ju-deep' : 'text-cheong-deep'}`}>총평 · {MODE_NAME[mode]}</p>
          <h2 id="summary-title" className="m-0 mt-1 text-[22px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[26px]">
            {total != null ? (
              <>{ilju}일주 종합 <span className={`text-[40px] tabular-nums sm:text-[48px] ${A ? 'text-ju' : 'text-cheong'}`}>{total}</span><span className="text-[17px] font-bold text-muted">점</span></>
            ) : (
              <>{ilju}일주 한 줄 총평</>
            )}
          </h2>
          {iljuOnly && total != null && <p className="m-0 mt-1 text-[13px] font-semibold text-muted">일주만으로 본 점수예요. 생년월일을 넣으면 내 점수가 나와요.</p>}
        </div>
      </div>
      <p className="m-0 mt-4 rounded-2xl bg-paper-2 px-5 py-4 text-[18px] leading-snug font-extrabold tracking-[-0.02em] text-ink sm:text-[20px]">
        “{line}”
      </p>
    </article>
  );
}

/** 결과 — 고른 모드로만 보여 주는 '운세 보고서' */
export function Result({ result: r, reading, mode, onFlip, onRetry, toast }: Props) {
  const A = mode === 'A';
  const m = A ? reading.modeA : reading.modeB;
  const full = r.full;
  const scores = A ? scoresForModeA(r) : scoresForModeB(r);
  const caution = A && scores ? cautionIndicator(r, scores) : null;
  const ex = reading.extra;
  const accent = A ? 'var(--color-ju)' : 'var(--color-cheong)';
  const notices: string[] = [];
  if (full && !full.hourKnown) notices.push('태어난 시간을 몰라 시주는 빼고 봤어요.');
  if (full && !full.genderSelected) notices.push('성별을 고르지 않아 대운은 순행으로 계산했어요.');
  const sign = full ? signOf(full.solar.month, full.solar.day) : null;

  return (
    <section id="sec-result" aria-labelledby="result-title" className={`rise pb-4 ${A ? 'mode-a' : 'mode-b'}`}>
      {/* 0. 총평: 캐릭터 + 종합 점수 + 한 줄 총평 */}
      <SummaryCard ilju={r.ilju} mode={mode} total={scores ? scores[0].value : iljuBaseScore(r.ilju).value} iljuOnly={!scores} line={shareCore(m.shareLine)} />

      {/* 1. 보고서 머리 + 점수 */}
      <article className="card mt-3">
        <div className="flex items-center justify-between gap-3">
          <span className={`tag shrink-0 whitespace-nowrap px-3 py-1 text-[13px] text-white ${A ? 'bg-ju-deep' : 'bg-cheong-deep'}`}>{MODE_NAME[mode]}</span>
          <span className="text-[13px] font-semibold text-muted">{full ? `${full.solar.year}.${full.solar.month}.${full.solar.day} 양력 · 만 ${full.age}세` : '일주 풀이'}</span>
        </div>
        <h2 id="result-title" className="m-0 mt-5 text-[32px] leading-tight font-extrabold tracking-[-0.04em] sm:text-[38px]">
          {r.ilju}일주 <span className="text-[18px] font-semibold text-muted">{STEM_HANJA[r.dayStem]}{BRANCH_HANJA[r.dayBranch]}</span>
        </h2>
        <p className="m-0 mt-1 text-[15px] font-semibold text-muted">일간 {r.dayStem}{r.dayElement} · {BRANCH_ANIMAL[r.dayBranch]}의 자리</p>
        <p className="accent-text m-0 mt-4 text-[22px] leading-snug font-extrabold tracking-[-0.03em] sm:text-[25px]">{m.title}</p>
        {reading.keywords && (
          <ul className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0">
            {reading.keywords.personality.map((k) => <li key={k} className="tag bg-paper-2 px-3 py-1 text-[14px] text-ink-2">#{k}</li>)}
          </ul>
        )}

        {scores ? (
          <div className="mt-7 grid items-center gap-6 border-t border-line pt-7 sm:grid-cols-[auto_1fr]" id="sec-score">
            <ScoreDial value={scores[0].value} label="종합" color={accent} size={168} />
            <ul className="m-0 grid list-none gap-4 p-0">
              {scores.slice(1).map((s) => (
                <li key={s.key}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[16px] font-bold">{s.label}</span>
                    <span className="text-[22px] font-extrabold tabular-nums">{s.value}<small className="ml-0.5 text-[13px] font-bold text-muted">점</small></span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-paper-2" role="img" aria-label={`${s.label} ${s.value}점`}>
                    <div className="h-full rounded-full" style={{ width: `${s.value}%`, background: BAR_COLOR[s.key], transition: 'width .8s ease' }} />
                  </div>
                  <p className="m-0 mt-1 text-[12.5px] text-muted">{s.basis.join(' · ')}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {caution && (
          <p className="m-0 mt-5 flex gap-2 rounded-2xl bg-ju-soft px-4 py-3 text-[15px] font-semibold text-ju-deep">
            <span aria-hidden>⚠︎</span><span><b>주의 지표</b> · {caution}</span>
          </p>
        )}
        {scores && <p className="m-0 mt-4 text-[13px] text-muted">{SCORE_BASIS_LINE}{notices.length ? ` ${notices.join(' ')}` : ''}</p>}
        {!full && (
          <div className="mt-6 rounded-2xl bg-paper-2 p-4">
            <p className="m-0 text-[15px] text-ink-2">공유 링크로 들어와 <b>일주 풀이만</b> 보고 있어요. 점수·오행·대운은 생년월일이 있어야 계산돼요.</p>
            <button type="button" className="btn-primary mt-3 w-full" onClick={onRetry}>내 생년월일로 보기</button>
          </div>
        )}
      </article>

      {/* 1-2. 올해 총운 — 한 줄 요약 → 올해 흐름 → 강점 → 조심할 점 → 올해 조언 */}
      <YearFortuneCard r={r} mode={mode} />

      {/* 2. 질문형 카드 */}
      {ex && (
        <article className={`mt-4 rounded-[24px] p-6 sm:p-7 ${A ? 'bg-ink text-white' : 'bg-cheong-soft text-ink'}`}>
          <p className={`m-0 text-[14px] font-bold ${A ? 'text-white/70' : 'text-cheong-deep'}`}>Q. 나한테 묻는 질문</p>
          <p className="m-0 mt-2 text-[22px] leading-snug font-extrabold tracking-[-0.03em]">{ex.questionCard}</p>
          <p className={`m-0 mt-4 border-t pt-4 text-[16px] leading-relaxed ${A ? 'border-white/15 text-white/90' : 'border-cheong/20 text-ink-2'}`}>
            <b className={A ? 'text-white' : 'text-cheong-deep'}>A.</b> {A ? reading.modeA.caution : reading.modeB.strength}
          </p>
        </article>
      )}

      {/* 3. 고민별 상황 카드 */}
      <div className="mt-10">
        <SectionHead kicker="고민별 풀이" title={A ? '돌려 말하지 않는 내 사주' : '무조건 내 편, 내 사주'} />
        <div className="grid gap-4 md:grid-cols-2">
          <SituationCard icon="me" tone="ink" title="나는 어떤 사람일까?" tag="성격" keywords={reading.keywords?.personality} text={m.personality} />
          <SituationCard icon="love" tone="love" title="내 연애 스타일은?" tag="썸·연애·재회" keywords={reading.keywords?.love} text={m.love} score={A ? scoreOf(scores, 'love') : undefined} />
          <SituationCard icon="money" tone="hwang" title="돈은 어떻게 모일까?" tag="재물" keywords={reading.keywords?.wealth} text={m.wealth} score={A ? scoreOf(scores, 'wealth') : undefined} />
          <SituationCard icon="work" tone="teal" title="일은 어디서 빛날까?" tag="커리어" keywords={reading.keywords?.career} text={m.career} score={A ? scoreOf(scores, 'career') : undefined} />
        </div>
        {A ? (
          <Callout tone="ju" items={[['조심할 점', reading.modeA.caution], ['현실적인 해결책 하나', reading.modeA.solution]]} />
        ) : (
          <Callout tone="cheong" items={[['당신의 가장 큰 강점', reading.modeB.strength], ['지금 할 수 있는 작은 행동', reading.modeB.action]]} footer={reading.modeB.cheerLine} />
        )}
      </div>

      {/* 4. 행운 아이템 · 좋은 행동 · 신강/신약 경향 */}
      {ex && (
        <div className="mt-10">
          <SectionHead kicker="오늘 바로 써먹기" title="가까이 두면 좋은 것" />
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="card">
              <p className="m-0 text-[14px] font-bold text-hwang-deep">가까이 두면 좋은 물건</p>
              <p className="m-0 mt-1 text-[22px] font-extrabold tracking-[-0.03em]">{ex.luckyItem.item}</p>
              <p className="m-0 mt-2 text-[15.5px] text-ink-2">{ex.luckyItem.why}</p>
            </article>
            <article className="card">
              <p className={`m-0 text-[14px] font-bold ${A ? 'text-ju-deep' : 'text-cheong-deep'}`}>오늘 하면 좋은 행동</p>
              <p className="m-0 mt-1 text-[22px] font-extrabold tracking-[-0.03em]">{ex.goodAction.action}</p>
              <p className="m-0 mt-2 text-[15.5px] text-ink-2">{ex.goodAction.why}</p>
            </article>
          </div>
          <StrengthCard tendency={ex.strengthTendency} stage={ex.twelveStage} ilju={r.ilju} />
        </div>
      )}

      <AdSlot slot="resultMiddle" label="결과 중간 광고 (300×250 / 336×280)" />

      {/* 5. 사주 원국 */}
      {full && (
        <article className="card mt-10" id="sec-pillars">
          <SectionHead kicker="사주팔자" title="사주 원국" desc="칸 위·아래 작은 글씨는 일간 기준 십신(천간·지지 본기)이에요." />
          <div className="grid grid-cols-4 gap-2">
            {[...full.pillars].reverse().map((p) => {
              const hidden = p.key === 'hour' && !full.hourKnown;
              const me = p.key === 'day';
              return (
                <div key={p.key} className={`rounded-2xl px-1 py-3 text-center ${me ? 'bg-ink text-white' : 'bg-paper-2'}`}>
                  <p className={`m-0 text-[13px] font-bold ${me ? 'text-white/70' : 'text-muted'}`}>{p.label}{me && ' · 나'}</p>
                  {hidden ? (
                    <>
                      <p className="m-0 mt-3 text-[28px] text-muted">—</p>
                      <p className="m-0 text-[12px] text-muted">시간 모름</p>
                    </>
                  ) : (
                    <>
                      <p className={`m-0 mt-1 text-[12px] ${me ? 'text-white/70' : 'text-muted'}`}>{p.stemTenGod}</p>
                      <p className="m-0 text-[26px] leading-tight font-extrabold">{p.stem}</p>
                      <p className="m-0 text-[26px] leading-tight font-extrabold">{p.branch}</p>
                      <p className={`m-0 text-[12px] ${me ? 'text-white/70' : 'text-muted'}`}>{p.branchTenGod}</p>
                      <div className="mt-2 flex justify-center gap-1">
                        <ElementChip el={p.stemElement} /><ElementChip el={p.branchElement} />
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      )}

      {/* 6. 오행 균형 */}
      {full && (
        <article className="card mt-4" id="sec-ohaeng">
          <SectionHead kicker="오행 균형" title="내 사주에 어떤 기운이 부족할까?" desc={`천간·지지 ${full.countedTotal}개 기준`} />
          <ElementRatio counts={full.counts} total={full.countedTotal} />
          <div className="my-6 border-t border-line" />
          <ElementPentagon counts={full.counts} dayElement={r.dayElement} />
          <div className="mt-5"><ElementNotes counts={full.counts} /></div>
        </article>
      )}

      {/* 7. 십신 */}
      {full && full.topTenGods.length > 0 && (
        <article className="card mt-4" id="sec-sipsin">
          <SectionHead kicker="십신" title="나를 움직이는 십신 2가지" desc="월간·월지를 먼저 보고 가장 두드러진 십신을 골랐어요." />
          <ul className="m-0 grid list-none gap-3 p-0">
            {full.topTenGods.map((t) => (
              <li key={t} className="soft">
                <p className="m-0 text-[19px] font-extrabold">{t}</p>
                <p className="m-0 mt-1 text-[16px]">{tenGodBody(t, mode)}</p>
              </li>
            ))}
          </ul>
        </article>
      )}

      {/* 8. 대운 */}
      {full && <DaeunCard r={r} />}

      {/* 9. 공유 */}
      <ShareCard result={r} reading={reading} mode={mode} scores={scores} toast={toast} />

      {/* 10. 보너스 별자리 */}
      {sign && (
        <article className="card mt-4" aria-labelledby="bonus-zodiac">
          <SectionHead kicker="보너스로 보는 별자리" title={`양력 생일로 보면 ${sign.name}`} id="bonus-zodiac" desc={`${sign.dates} · ${sign.element}의 별자리`} />
          <div className="flex gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-paper-2 text-[34px]" aria-hidden>{sign.symbol}</span>
            <div>
              <p className="m-0 text-[18px] font-extrabold">{A ? sign.modeA.title : sign.modeB.title}</p>
              <p className="m-0 mt-1 text-[16px] text-ink-2">{A ? sign.modeA.line : sign.modeB.line}</p>
              <a href={href(zodiacPath(sign))} className="mt-2 inline-block text-[15px] font-bold text-ink no-underline">{sign.name} 운세·성격·궁합 →</a>
            </div>
          </div>
        </article>
      )}

      {/* 11. 반대 버전 */}
      <aside className={`mt-8 rounded-[24px] p-6 text-center sm:p-8 ${A ? 'bg-cheong-soft' : 'bg-ju-soft'}`}>
        <p className="m-0 text-[15px] font-semibold text-ink-2">같은 사주, 다른 말투로 들어 볼까요?</p>
        <button type="button" onClick={onFlip} className={`btn mt-3 w-full text-white sm:w-auto ${A ? 'bg-cheong-deep' : 'bg-ju-deep'}`}>
          반대 버전도 보기 — {MODE_NAME[A ? 'B' : 'A']}
        </button>
        <button type="button" onClick={onRetry} className="mt-3 block w-full text-[15px] font-semibold text-muted underline-offset-4 hover:underline">다른 생년월일로 보기</button>
      </aside>

      {/* 결과 하단 광고 — 공유·모드 전환 버튼이 모두 끝난 뒤에만 */}
      <div className="mt-8"><AdSlot slot="resultBottom" label="결과 하단 광고" /></div>
    </section>
  );
}

/** 올해 총운 카드 — 모드마다 따로 쓴 문장 */
/** 긴 문단을 문장 기준으로 두 덩어리로 나눠 읽기 편하게 */
function splitHalf(t: string): string[] {
  const xs = t.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (xs.length < 6) return [t];
  const h = Math.ceil(xs.length / 2);
  return [xs.slice(0, h).join(' '), xs.slice(h).join(' ')];
}

const YEAR_FIELD_TITLE: [YearFieldKey, string][] = [
  ['love', '애정운'], ['wealth', '재물운'], ['work', '직장운'], ['study', '학업·시험운'], ['health', '건강운'],
];

function YearFortuneCard({ r, mode }: { r: SajuResult; mode: Mode }) {
  const A = mode === 'A';
  const y = yearFortune(r, mode);
  const label = A ? 'text-ju-deep' : 'text-cheong-deep';
  const dot = A ? 'bg-ju' : 'bg-cheong';
  const items: [string, string, string][] = [
    ['flow', `${y.year}년 흐름`, y.flow],
    ['strength', '타고난 강점', y.strength],
    ['caution', '조심할 점', y.caution],
    ['advice', `${y.year}년 조언`, y.advice],
  ];
  return (
    <div className="mt-4 grid gap-3" id="sec-year">
      <article className="card" aria-labelledby="year-title">
        <p className={`m-0 text-[14px] font-bold ${label}`}>{y.year} 총운 · {y.pillar}년 · {y.tenGod}의 해</p>
        <h2 id="year-title" className="m-0 mt-1 text-[23px] leading-snug font-extrabold tracking-[-0.03em] sm:text-[27px]">{y.headline}</h2>
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0" aria-label={`${y.year}년 키워드`}>
          {y.keywords.map((k) => <li key={k} className="tag bg-paper-2 px-3 py-1 text-[14px] text-ink-2">#{k}</li>)}
        </ul>
        <p className={`m-0 mt-3 rounded-2xl px-5 py-4 text-[16.5px] leading-[1.75] font-semibold text-ink ${A ? 'bg-ju-soft' : 'bg-cheong-soft'}`} data-year-summary>{y.summary}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2" id="year-months">
          <div className="rounded-2xl bg-paper-2 px-4 py-3">
            <p className={`m-0 text-[14px] font-bold ${label}`}>좋은 달</p>
            <p className="m-0 mt-0.5 text-[18px] font-extrabold">{y.goodMonths.length ? y.goodMonths.map((m) => `${m}월`).join(' · ') : '고르게 무난'}</p>
            <p className="m-0 mt-1 text-[14.5px] text-ink-2">{y.goodMonths.length ? y.monthNote.good : y.monthNote.none}</p>
          </div>
          <div className="rounded-2xl bg-paper-2 px-4 py-3">
            <p className="m-0 text-[14px] font-bold text-hwang-deep">조심할 달</p>
            <p className="m-0 mt-0.5 text-[18px] font-extrabold">{y.carefulMonths.length ? y.carefulMonths.map((m) => `${m}월`).join(' · ') : '특별히 없음'}</p>
            <p className="m-0 mt-1 text-[14.5px] text-ink-2">{y.carefulMonths.length ? y.monthNote.careful : y.monthNote.none}</p>
          </div>
        </div>
        <p className="m-0 mt-2 text-[13px] text-muted">달은 절기 기준이라 양력으로는 그달 초순(4~8일 무렵)부터 바뀌어요.</p>
      </article>

      <div className="card !p-0" role="group" aria-label={`${y.year} 총운 자세히`} id="year-detail">
        <p className={`m-0 px-5 pt-4 text-[13px] font-bold sm:px-7 ${label}`}>{y.year} 총운 자세히 · 눌러서 펼쳐 보세요</p>
        {items.map(([k, h, t]) => (
          <Accordion key={k} title={h} dot={dot}>
            <div className="grid gap-3 px-5 pb-5 sm:px-7 sm:pl-[50px]" data-year-part={k}>
              {splitHalf(t).map((x, i) => <p key={i} className="m-0 text-[16.5px] leading-[1.8] text-ink-2">{x}</p>)}
            </div>
          </Accordion>
        ))}
      </div>

      <div className="card !p-0" role="group" aria-label={`${y.year} 분야별 운세`} id="year-fields">
        <p className={`m-0 px-5 pt-4 text-[13px] font-bold sm:px-7 ${label}`}>{y.year} 분야별 운세 · {MODE_NAME[mode]} 말투</p>
        {YEAR_FIELD_TITLE.map(([k, h]) => (
          <Accordion key={k} title={h} dot={dot}>
            <FieldDetail d={y.fields[k]} mode={mode} attr={`year-${k}`} tipLabel="올해의 실천 팁" sceneLabel="올해 이런 장면이 생길 수 있어요" />
          </Accordion>
        ))}
      </div>
    </div>
  );
}

const scoreOf = (scores: ScoreItem[] | null, k: ScoreItem['key']) => scores?.find((s) => s.key === k)?.value;

const TONE: Record<string, { bg: string; fg: string }> = {
  ink: { bg: 'bg-paper-2', fg: 'text-ink' },
  love: { bg: 'bg-love-soft', fg: 'text-love-deep' },
  hwang: { bg: 'bg-hwang-soft', fg: 'text-hwang-deep' },
  teal: { bg: 'bg-teal-soft', fg: 'text-teal-deep' },
};

function SituationIcon({ icon }: { icon: 'me' | 'love' | 'money' | 'work' }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
      {icon === 'me' && <><circle {...p} cx="12" cy="8.5" r="3.5" /><path {...p} d="M5 19.5a7 7 0 0 1 14 0" /></>}
      {icon === 'love' && <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.7 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="currentColor" />}
      {icon === 'money' && <><circle {...p} cx="12" cy="12" r="8" /><path {...p} d="M9.5 9.2 12 13l2.5-3.8M9.5 13h5M12 13v3.5" /></>}
      {icon === 'work' && <><rect {...p} x="4" y="8" width="16" height="11" rx="2" /><path {...p} d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8M4 13h16" /></>}
    </svg>
  );
}

function SituationCard({ icon, tone, title, tag, keywords, text, score }: {
  icon: 'me' | 'love' | 'money' | 'work'; tone: keyof typeof TONE; title: string; tag: string; keywords?: string[]; text: string; score?: number;
}) {
  const t = TONE[tone];
  return (
    <article className="card flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${t.bg} ${t.fg}`}><SituationIcon icon={icon} /></span>
          <div>
            <p className={`m-0 text-[13px] font-bold ${t.fg}`}>{tag}</p>
            <h3 className="m-0 text-[19px] leading-snug font-extrabold tracking-[-0.03em]">{title}</h3>
          </div>
        </div>
        {score != null && (
          <span className={`shrink-0 text-[24px] font-extrabold tabular-nums ${t.fg}`}>{score}<small className="text-[12px]">점</small></span>
        )}
      </div>
      {keywords && (
        <ul className="m-0 mt-4 flex list-none flex-wrap gap-1.5 p-0">
          {keywords.map((k) => <li key={k} className={`tag ${t.bg} text-ink-2`}>#{k}</li>)}
        </ul>
      )}
      <p className="m-0 mt-3 text-[17px] leading-[1.75]">{text}</p>
    </article>
  );
}

function Callout({ tone, items, footer }: { tone: 'ju' | 'cheong'; items: [string, string][]; footer?: ReactNode }) {
  const cls = tone === 'ju' ? 'bg-ju-soft' : 'bg-cheong-soft';
  return (
    <aside className={`mt-4 rounded-[24px] p-6 ${cls}`}>
      {items.map(([h, t], i) => (
        <div key={h} className={i ? 'mt-5' : ''}>
          <h3 className={`m-0 text-[15px] font-bold ${tone === 'ju' ? 'text-ju-deep' : 'text-cheong-deep'}`}>{h}</h3>
          <p className="m-0 mt-1 text-[17px] font-semibold">{t}</p>
        </div>
      ))}
      {footer && <p className="m-0 mt-5 text-[19px] font-extrabold tracking-[-0.03em] text-cheong-deep">“{footer}”</p>}
    </aside>
  );
}

/** 신강/신약 경향 — 일주만으로 본 경향이라는 단서를 꼭 붙인다 */
function StrengthCard({ tendency, stage, ilju }: { tendency: string; stage: string; ilju: string }) {
  const pos = tendency.includes('신약') ? 0 : tendency.includes('신강') ? 2 : 1;
  const labels = ['신약', '중화', '신강'];
  return (
    <article className="card mt-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="m-0 text-[14px] font-bold text-ink-2">내 일주의 힘</p>
        <p className="m-0 text-[13px] text-muted">십이운성 · {stage}</p>
      </div>
      <p className="m-0 mt-1 text-[22px] font-extrabold tracking-[-0.03em]">{tendency}</p>
      <div className="mt-4 grid grid-cols-3 gap-1.5" role="img" aria-label={`신약·중화·신강 중 ${labels[pos]} 쪽`}>
        {labels.map((l, i) => (
          <div key={l} className="text-center">
            <div className={`h-2.5 rounded-full ${i === pos ? 'bg-ink' : 'bg-paper-2'}`} />
            <span className={`mt-1 block text-[13px] font-semibold ${i === pos ? 'text-ink' : 'text-muted'}`}>{l}</span>
          </div>
        ))}
      </div>
      <p className="m-0 mt-3 text-[14px] text-muted">{ilju}일주 한 자리만 보고 짚은 경향이에요. 월지와 나머지 글자까지 보면 달라질 수 있어요.</p>
    </article>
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
      <div className="soft">
        <p className="m-0 text-[15px] font-bold text-ink-2">현재 대운 · 일간과 <span className="text-ju-deep">{d.relation}</span></p>
        <p className="m-0 mt-1 text-[17px]">{intro} {d.text}</p>
        {d.next && (
          <p className="m-0 mt-3 border-t border-line pt-3 text-[16px] text-ink-2">
            <b>다음 대운</b> · {d.next.age}세부터 {d.next.korean} 대운({nextEl} 기운)
          </p>
        )}
      </div>
      <ol className="no-scrollbar m-0 mt-4 flex list-none gap-2 overflow-x-auto p-0 pb-1" aria-label="대운 목록">
        {full.luck.pillars.slice(0, 8).map((p, i) => {
          const now = d.started && i === full.luck.pillars.indexOf(d.current);
          return (
            <li key={p.age} className={`min-w-[72px] rounded-2xl px-2 py-3 text-center ${now ? 'bg-ink text-white' : 'bg-paper-2'}`}>
              <p className={`m-0 text-[12px] font-bold ${now ? 'text-white/70' : 'text-muted'}`}>{p.age}세~</p>
              <p className="m-0 text-[20px] leading-tight font-extrabold">{p.korean}</p>
              <p className={`m-0 text-[12px] ${now ? 'text-white/70' : 'text-muted'}`}>{STEM_HANJA[p.pillar.heavenlyStem]}{BRANCH_HANJA[p.pillar.earthlyBranch]}</p>
              {now && <p className="m-0 text-[11px] font-extrabold">지금</p>}
            </li>
          );
        })}
      </ol>
    </article>
  );
}
