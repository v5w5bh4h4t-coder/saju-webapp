/**
 * 빌드 시 정적 HTML로 생성하는 페이지들 (SEO용). 일주 풀이 문장은 saju-data-v2.1.json에서 온다.
 * 페이지 안의 상호작용은 모드 전환(작은 인라인 스크립트)과 /2027/ 계산기뿐이다.
 */
import { TTI_2027 } from '../content/tti2027';
import { Island } from './island';
import type { ReactNode } from 'react';
import { getTenGod } from 'manseryeok';
import { CONTACT_EMAIL, MODE_NAME, NEW_YEAR, SITE_NAME, href } from '../config';
import { Columns, Footer, Header, TabBar, type TabKey } from '../components/Layout';
import { NewYearApp } from '../components/NewYear';
import { DISCLAIMER } from '../components/disclaimer';
import { ELEMENT_BRIDGE_NOTE, signsForElement, zodiacPath } from '../lib/zodiac';
import { AdSlot, ElementChip, SectionHead } from '../components/ui';
import { COLUMNS, columnPath, type Column } from '../content/columns';
import { RELATION_DESC, branchRelations } from '../lib/branch-relations';
import {
  BRANCHES, BRANCH_ANIMAL, BRANCH_ELEMENT, BRANCH_HANJA, ELEMENT_HANJA, ELEMENT_VAR, SIXTY, STEMS, STEM_ELEMENT, STEM_HANJA,
  type Branch, type Stem,
} from '../lib/constants';
import { sajuData, tenGodBody } from '../lib/match';
import { YEAR_BRANCH, YEAR_CODE, YEAR_HANJA, yearBasics } from '../lib/newyear';
import { iljuPath, ttiPath } from '../lib/slugs';

/* ---------- 공통 ---------- */

/** noAd: 오류 페이지처럼 광고를 두면 안 되는 화면 */
export function Shell({ current, crumbs, children, noAd = false }: { current?: TabKey; crumbs?: [string, string][]; children: ReactNode; noAd?: boolean }) {
  return (
    <>
      <Header current={current} />
      <main className="mx-auto w-full max-w-[1040px] px-4 sm:px-6">
        {crumbs && (
          <nav aria-label="현재 위치" className="pt-4 text-[14px] text-muted">
            <ol className="m-0 flex list-none flex-wrap gap-1 p-0">
              <li><a href={href('')} className="text-muted">홈</a></li>
              {crumbs.map(([p, l], i) => (
                <li key={p} className="before:mx-1 before:content-['›']">
                  {i === crumbs.length - 1 ? <span aria-current="page">{l}</span> : <a href={href(p)} className="text-muted">{l}</a>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {children}
        {!noAd && <AdSlot slot="bottom" label="페이지 하단 광고" isStatic />}
      </main>
      <Footer />
      <TabBar current={current} />
    </>
  );
}

export function PageTitle({ kicker, title, lead }: { kicker: string; title: string; lead?: ReactNode }) {
  return (
    <header className="pt-7 pb-3">
      <p className="kicker m-0">{kicker}</p>
      <h1 className="m-0 mt-1 text-[30px] leading-tight font-extrabold tracking-[-0.04em] sm:text-[40px]">{title}</h1>
      {lead && <p className="m-0 mt-3 max-w-[720px] text-[17px] text-ink-2">{lead}</p>}
    </header>
  );
}

export function ModeToggle() {
  return (
    <div className="sticky top-[60px] z-20 -mx-4 border-b border-line bg-white px-4 pt-2 pb-3 sm:-mx-6 sm:px-6">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="풀이 모드">
        <button type="button" data-set-mode="A" aria-pressed="true"
          className="min-h-[52px] rounded-full bg-paper-2 px-2 text-[16px] font-bold text-muted aria-pressed:bg-ju-deep aria-pressed:text-white">
          {MODE_NAME.A}
        </button>
        <button type="button" data-set-mode="B" aria-pressed="false"
          className="min-h-[52px] rounded-full bg-paper-2 px-2 text-[16px] font-bold text-muted aria-pressed:bg-cheong-deep aria-pressed:text-white">
          {MODE_NAME.B}
        </button>
      </div>
    </div>
  );
}

/** 모드별 텍스트 — 정적 HTML에 둘 다 넣고 CSS로 전환 */
export function Dual({ a, b, as: Tag = 'p', className = '' }: { a: ReactNode; b: ReactNode; as?: 'p' | 'span' | 'div'; className?: string }) {
  return (
    <>
      <Tag className={`only-a ${className}`}>{a}</Tag>
      <Tag className={`only-b ${className}`}>{b}</Tag>
    </>
  );
}

export function Cta({ ilju }: { ilju?: string }) {
  return (
    <aside className="card mt-6 text-center">
      <p className="m-0 text-[22px] font-extrabold tracking-[-0.03em]">{ilju ? `${ilju}일주, 내 사주 전체는 어떨까?` : '내 사주는 어떨까?'}</p>
      <p className="m-0 mt-1.5 text-[15px] text-ink-2">생년월일만 넣으면 사주 원국·오행 균형·십신·대운과 점수까지 무료로 볼 수 있어요.</p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <a href={href('saju/')} className="btn-primary">내 사주 보러 가기</a>
        <a href={href(`${NEW_YEAR}/`)} className="btn-ghost">{NEW_YEAR} 신년운세 보기</a>
      </div>
    </aside>
  );
}

const relLabel = (k: string) => (k === '동일' ? '같은 띠' : k);
const BRANCH_YANG = new Set<Branch>(['자', '인', '진', '오', '신', '술']);

/* ---------- 2027 신년운세 ---------- */

export function NewYearPage() {
  const tg = (s: Stem) => getTenGod(s, '정');
  return (
    <Shell crumbs={[[`${NEW_YEAR}/`, `${NEW_YEAR} 신년운세`]]}>
      <PageTitle kicker={`${NEW_YEAR} 정미(${YEAR_HANJA})년 · 무료`} title={`${NEW_YEAR} 신년운세 — 정미년, 내 한 해는?`}
        lead={<>2027년은 천간 <b>정(丁)화</b>와 지지 <b>미(未)토</b>가 만나는 정미년, 붉은 양의 해예요. 생년월일을 넣으면 정미년의 두 기운이 내 일간에게 어떤 십신으로 들어오는지, 일지와 어떤 관계인지, 오행이 어떻게 달라지는지 계산해 드려요.</>} />
      <Island id="ny-app"><NewYearApp /></Island>

      <section className="card mt-6" aria-labelledby="ny-stems">
        <SectionHead id="ny-stems" kicker="일간별 한눈에" title={`일간별 ${NEW_YEAR}년 정(丁)화의 의미`}
          desc="태어난 날의 천간(일간)에 따라 같은 정화가 다른 십신으로 들어와요." />
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
          {STEMS.map((s) => (
            <li key={s} className="rounded-2xl bg-paper-2/60 p-4">
              <p className="m-0 flex items-center gap-2 text-[16px] font-extrabold">
                <ElementChip el={STEM_ELEMENT[s]} /> {s}{STEM_ELEMENT[s]} 일간 → <span className="text-ju-deep">{tg(s)}</span>
              </p>
              <p className="m-0 mt-1.5 text-[15.5px] text-ink-2">{tenGodBody(tg(s), 'A')}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="card mt-4" aria-labelledby="ny-tti">
        <SectionHead id="ny-tti" kicker="띠별 2027년 운세" title="12띠 2027년 운세 — 총운·재물·연애·건강" desc="띠마다 정미년과의 합·충·형을 바탕으로 총운, 재물운, 연애운, 건강운을 정리했어요. 내 띠를 눌러 보세요." />
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-4">
          {BRANCHES.map((b) => {
            const rel = branchRelations(b, YEAR_BRANCH);
            return (
              <li key={b}>
                <a href={href(ttiPath(b))} className="flex min-h-[72px] flex-col justify-center rounded-2xl border border-line bg-card px-3 py-2 text-ink no-underline hover:border-ink-2">
                  <span className="text-[16px] font-extrabold">{BRANCH_ANIMAL[b]}띠 <span className="h-serif text-muted">{BRANCH_HANJA[b]}</span></span>
                  <span className="text-[13.5px] font-semibold text-ju-deep">{rel.length ? rel.map(relLabel).join('·') : '두드러진 관계 없음'}</span>
                  <span className="mt-0.5 line-clamp-1 text-[13px] text-ink-2">{TTI_2027[b].total.split('. ')[0].replace(/\.$/, '')}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card mt-4" aria-labelledby="ny-faq">
        <SectionHead id="ny-faq" kicker="자주 묻는 질문" title={`${NEW_YEAR} 신년운세 FAQ`} />
        <Faq items={NEW_YEAR_FAQ} />
      </section>
      <Columns />
    </Shell>
  );
}

export const NEW_YEAR_FAQ = [
  { q: `${NEW_YEAR}년은 무슨 해인가요?`, a: `${NEW_YEAR}년은 60갑자로 정미(丁未)년입니다. 천간 정은 음의 화, 지지 미는 음의 토이며 띠로는 양띠 해입니다. 사주에서는 입춘(2027년 2월 4일 무렵)부터 정미년으로 봅니다.` },
  { q: '신년운세는 어떻게 계산하나요?', a: '그해의 간지(세운)를 내 사주 원국, 특히 일간·일지와 맞대어 봅니다. 이 사이트는 정미년 천간·지지가 내 일간에게 어떤 십신인지, 일지와 합·충 관계가 있는지, 오행이 어떻게 달라지는지를 계산합니다.' },
  { q: '무료인가요? 생년월일이 저장되나요?', a: '전부 무료이고 가입이 없습니다. 생년월일은 브라우저 안에서만 계산하며 서버로 보내거나 저장하지 않습니다.' },
  { q: '점수가 낮으면 나쁜 해인가요?', a: '아닙니다. 점수는 세운과 원국의 관계를 수치로 옮긴 참고용 지표일 뿐이며, 한 해의 결과를 정하지 않습니다.' },
];

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <dl className="m-0 grid gap-3">
      {items.map((f) => (
        <div key={f.q} className="rounded-2xl bg-paper-2/60 p-4">
          <dt className="text-[16px] font-extrabold">Q. {f.q}</dt>
          <dd className="m-0 mt-1 text-[15.5px] text-ink-2">{f.a}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- 60일주 ---------- */

export function IljuIndexPage() {
  const data = sajuData();
  return (
    <Shell crumbs={[['ilju/', '60일주']]}>
      <PageTitle kicker="60갑자 일주 도감" title="60일주 풀이 — 내 일주는 어떤 사람?"
        lead="태어난 날의 간지인 일주는 사주에서 '나'를 가장 직접적으로 보여 주는 자리예요. 60개 일주의 성격·재물·연애·직업 풀이를 직설 버전과 응원 버전으로 볼 수 있어요." />
      {STEMS.map((s) => (
        <section key={s} className="mt-6" aria-labelledby={`stem-${s}`}>
          <h2 id={`stem-${s}`} className="h-serif m-0 mb-3 flex items-center gap-2 text-[22px] font-black">
            <ElementChip el={STEM_ELEMENT[s]} /> {s}{STEM_ELEMENT[s]}({STEM_HANJA[s]}) 일간
          </h2>
          <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {SIXTY.filter((c) => c[0] === s).map((c) => (
              <li key={c}>
                <a href={href(iljuPath(c))} className="card flex h-full gap-3 !p-4 text-ink no-underline hover:-translate-y-0.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-paper-2 text-[16px] font-extrabold" style={{ color: `var(--${ELEMENT_VAR[STEM_ELEMENT[c[0] as Stem]]}-deep)` }}>{c}</span>
                  <span>
                    <span className="block text-[17px] font-extrabold">{c}일주</span>
                    <span className="mt-0.5 block text-[14.5px] text-ink-2">{data.ilju[c].modeA.title}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Cta />
    </Shell>
  );
}

export function IljuPage({ code }: { code: string }) {
  const e = sajuData().ilju[code];
  const s = code[0] as Stem, b = code[1] as Branch;
  const idx = SIXTY.indexOf(code);
  const prev = SIXTY[(idx + 59) % 60], next = SIXTY[(idx + 1) % 60];
  const y = yearBasics(s, b);
  const sections: [string, string, keyof typeof e.keywords][] = [
    ['🪞', '성격', 'personality'], ['💰', '재물', 'wealth'], ['💌', '연애', 'love'], ['🧭', '직업', 'career'],
  ];
  return (
    <Shell crumbs={[['ilju/', '60일주'], [iljuPath(code), `${code}일주`]]}>
      <header className="pt-7 pb-3 text-center">
        <p className="m-0 text-[15px] font-semibold text-muted" aria-hidden>{STEM_HANJA[s]}{BRANCH_HANJA[b]}</p>
        <p className="kicker m-0 mt-1">{code}({STEM_HANJA[s]}{BRANCH_HANJA[b]})일주 · 일간 {s}{STEM_ELEMENT[s]} · 일지 {b}{BRANCH_ELEMENT[b]}({BRANCH_ANIMAL[b]})</p>
        <h1 className="m-0 mt-2 text-[30px] leading-snug font-extrabold tracking-[-0.04em] sm:text-[38px]">{code}일주 성격·재물·연애·직업 풀이</h1>
        <Dual className="h-serif m-0 mt-3 text-[20px] font-black text-ju" a={e.modeA.title} b={<span className="text-cheong">{e.modeB.title}</span>} />
        <ul className="m-0 mt-4 flex list-none flex-wrap justify-center gap-2 p-0">
          {e.keywords.personality.map((k) => <li key={k} className="tag bg-paper-2 px-3 py-1 text-[14px] text-ink-2">#{k}</li>)}
        </ul>
      </header>
      <ModeToggle />

      <div className="mt-2 grid gap-4 md:grid-cols-2">
        {sections.map(([emoji, label, key]) => (
          <article key={key} className="card">
            <h2 className="h-serif m-0 text-[21px] font-black"><span aria-hidden className="mr-1.5">{emoji}</span>{code}일주의 {label}</h2>
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
              {e.keywords[key].map((k) => <li key={k} className="tag bg-card text-ink-2 ring-1 ring-line">#{k}</li>)}
            </ul>
            <Dual className="m-0 mt-3 text-[17px] leading-[1.75]" a={e.modeA[key]} b={e.modeB[key]} />
          </article>
        ))}
      </div>

      <div className="only-a">
        <aside className="mt-4 rounded-[22px] border border-ju/35 bg-ju-soft p-5">
          <h2 className="m-0 text-[15px] font-extrabold text-ju-deep">조심할 점</h2>
          <p className="m-0 mt-1 text-[17px] font-semibold">{e.modeA.caution}</p>
          <h2 className="m-0 mt-4 text-[15px] font-extrabold text-ju-deep">현실적인 해결책 1개</h2>
          <p className="m-0 mt-1 text-[17px] font-semibold">{e.modeA.solution}</p>
        </aside>
      </div>
      <div className="only-b">
        <aside className="mt-4 rounded-[22px] border border-cheong/35 bg-cheong-soft p-5">
          <h2 className="m-0 text-[15px] font-extrabold text-cheong-deep">가장 큰 강점</h2>
          <p className="m-0 mt-1 text-[17px] font-semibold">{e.modeB.strength}</p>
          <h2 className="m-0 mt-4 text-[15px] font-extrabold text-cheong-deep">지금 할 수 있는 작은 행동</h2>
          <p className="m-0 mt-1 text-[17px] font-semibold">{e.modeB.action}</p>
          <p className="h-serif m-0 mt-4 text-[19px] font-black text-cheong">“{e.modeB.cheerLine}”</p>
        </aside>
      </div>

      {e.questionCard && (
        <section className="mt-4 grid gap-4 sm:grid-cols-2" aria-label={`${code}일주 한눈에`}>
          <article className="rounded-[24px] bg-ink p-6 text-white sm:col-span-2">
            <p className="m-0 text-[14px] font-bold text-white/70">Q. {code}일주에게 묻는 질문</p>
            <p className="m-0 mt-2 text-[21px] leading-snug font-extrabold tracking-[-0.03em]">{e.questionCard}</p>
          </article>
          <article className="card">
            <p className="m-0 text-[14px] font-bold text-hwang-deep">가까이 두면 좋은 물건</p>
            <p className="m-0 mt-1 text-[21px] font-extrabold">{e.luckyItem.item}</p>
            <p className="m-0 mt-2 text-[15.5px] text-ink-2">{e.luckyItem.why}</p>
          </article>
          <article className="card">
            <p className="m-0 text-[14px] font-bold text-ink-2">오늘 하면 좋은 행동</p>
            <p className="m-0 mt-1 text-[21px] font-extrabold">{e.goodAction.action}</p>
            <p className="m-0 mt-2 text-[15.5px] text-ink-2">{e.goodAction.why}</p>
          </article>
          <article className="card sm:col-span-2">
            <p className="m-0 text-[14px] font-bold text-ink-2">일주의 힘 · 십이운성 {e.twelveStage}</p>
            <p className="m-0 mt-1 text-[21px] font-extrabold">{e.strengthTendency}</p>
            <p className="m-0 mt-2 text-[14px] text-muted">{code}일주 한 자리만 보고 짚은 경향이에요. 월지와 나머지 글자까지 보면 달라질 수 있어요.</p>
          </article>
        </section>
      )}


      <section className="card mt-4" aria-labelledby="ilju-2027">
        <SectionHead id="ilju-2027" kicker={`${NEW_YEAR} 정미년`} title={`${code}일주에게 ${NEW_YEAR}년은?`}
          desc={`일간 ${s}${STEM_ELEMENT[s]} 기준으로 정미년의 천간 정(丁)과 지지 미(未)를 본 결과예요. 생년월일을 넣으면 원국·대운까지 반영해 더 자세히 볼 수 있어요.`} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-paper-2/60 p-4">
            <p className="m-0 text-[13px] font-bold text-muted">천간 정(丁)화 → {y.stemTenGod}</p>
            <Dual className="m-0 mt-1 text-[16px]" a={tenGodBody(y.stemTenGod, 'A')} b={tenGodBody(y.stemTenGod, 'B')} />
          </div>
          <div className="rounded-2xl bg-paper-2/60 p-4">
            <p className="m-0 text-[13px] font-bold text-muted">지지 미(未)토 → {y.branchTenGod}</p>
            <Dual className="m-0 mt-1 text-[16px]" a={tenGodBody(y.branchTenGod, 'A')} b={tenGodBody(y.branchTenGod, 'B')} />
          </div>
        </div>
        <p className="m-0 mt-3 text-[15.5px] text-ink-2">
          <b>일지 {b}와 미의 관계:</b>{' '}
          {y.branchRelations.length ? y.branchRelations.map((k) => `${relLabel(k)} — ${RELATION_DESC[k]}`).join(' ') : '합·충·형 같은 두드러진 관계는 없어요.'}
        </p>
        <a href={href(`${NEW_YEAR}/`)} className="btn-primary mt-4 w-full">내 생년월일로 {NEW_YEAR} 신년운세 보기</a>
      </section>

      <section className="card mt-4" aria-labelledby="ilju-share">
        <SectionHead id="ilju-share" kicker="공유용 한 줄" title={`${code}일주를 한 줄로`} />
        <figure className="m-0 rounded-[20px] bg-ink p-5 text-center text-white">
          <Dual as="div" className="h-serif text-[20px] leading-snug font-black" a={e.modeA.shareLine} b={e.modeB.shareLine} />
        </figure>
        <p className="m-0 mt-3 text-[14px] text-muted">결과 공유 링크: <a href={href(`saju/?ilju=${encodeURIComponent(code)}`)} className="font-bold text-ju-deep">{code}일주 결과 바로 보기</a></p>
      </section>

      <section className="card mt-4" aria-labelledby="ilju-zodiac">
        <SectionHead id="ilju-zodiac" kicker="별자리로 이어 보기" title={`${STEM_ELEMENT[s]} 기운과 닮은 별자리`}
          desc={signsForElement(STEM_ELEMENT[s]).length ? ELEMENT_BRIDGE_NOTE[signsForElement(STEM_ELEMENT[s])[0].element] : undefined} />
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {signsForElement(STEM_ELEMENT[s]).map((z) => (
            <li key={z.id}><a href={href(zodiacPath(z))} className="chip no-underline"><span aria-hidden className="mr-1">{z.symbol}</span>{z.name} 운세</a></li>
          ))}
          <li><a href={href('zodiac/')} className="chip no-underline">12별자리 전체</a></li>
        </ul>
      </section>

      <nav className="card mt-4" aria-labelledby="ilju-more">
        <h2 id="ilju-more" className="h-serif m-0 text-[20px] font-black">{s}{STEM_ELEMENT[s]} 일간의 다른 일주</h2>
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
          {SIXTY.filter((c) => c[0] === s && c !== code).map((c) => (
            <li key={c}><a href={href(iljuPath(c))} className="chip no-underline">{c}일주</a></li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between gap-2 text-[15px] font-bold">
          <a href={href(iljuPath(prev))} className="text-ink-2">← {prev}일주</a>
          <a href={href('ilju/')} className="text-ink-2">60일주 전체</a>
          <a href={href(iljuPath(next))} className="text-ink-2">{next}일주 →</a>
        </div>
      </nav>
      <Cta ilju={code} />
    </Shell>
  );
}

/* ---------- 띠별 ---------- */

export const birthYearsOf = (b: Branch) => {
  const out: number[] = [];
  for (let y = 2026; y >= 1930; y--) if (BRANCHES[(((y - 4) % 12) + 12) % 12] === b) out.push(y);
  return out;
};

export function TtiIndexPage() {
  return (
    <Shell crumbs={[['tti/', '띠별 운세']]}>
      <PageTitle kicker={`${NEW_YEAR} 정미년 · 12띠`} title={`띠별 ${NEW_YEAR} 정미년 — 내 띠와 양띠 해의 관계`}
        lead="띠는 태어난 해의 지지(연지)예요. 2027년 정미년의 지지 미(未)와 12띠 사이의 합·충·형 관계를 정리하고, 같은 지지를 가진 일주 풀이로 이어 드려요." />
      <ul className="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {BRANCHES.map((b) => {
          const rel = branchRelations(b, YEAR_BRANCH);
          return (
            <li key={b}>
              <a href={href(ttiPath(b))} className="card flex h-full items-center gap-4 text-ink no-underline hover:-translate-y-0.5">
                <span className="h-serif flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-[28px] font-black text-white" style={{ background: `var(--${ELEMENT_VAR[BRANCH_ELEMENT[b]]})` }}>{BRANCH_HANJA[b]}</span>
                <span>
                  <span className="block text-[18px] font-extrabold">{BRANCH_ANIMAL[b]}띠 ({b})</span>
                  <span className="block text-[14px] text-muted">{birthYearsOf(b).slice(0, 4).reverse().join(' · ')}년생 …</span>
                  <span className="block text-[14.5px] font-bold text-ju-deep">정미년과 {rel.length ? rel.map(relLabel).join('·') : '두드러진 관계 없음'}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <Cta />
    </Shell>
  );
}

export function TtiPage({ branch: b }: { branch: Branch }) {
  const rel = branchRelations(b, YEAR_BRANCH);
  const years = birthYearsOf(b);
  const iljus = SIXTY.filter((c) => c[1] === b);
  const data = sajuData();
  const animal = BRANCH_ANIMAL[b];
  return (
    <Shell crumbs={[['tti/', '띠별 운세'], [ttiPath(b), `${animal}띠`]]}>
      <PageTitle kicker={`${NEW_YEAR} 정미년 띠별`} title={`${animal}띠 ${NEW_YEAR}년 — 정미년과 ${animal}띠(${b}${BRANCH_HANJA[b]})`}
        lead={`${animal}띠는 지지 ${b}(${BRANCH_HANJA[b]})에 해당해요. 오행은 ${BRANCH_ELEMENT[b]}(${ELEMENT_HANJA[BRANCH_ELEMENT[b]]}), 음양은 ${BRANCH_YANG.has(b) ? '양' : '음'}이에요.`} />

      <section className="card mt-4" aria-labelledby="tti-years">
        <SectionHead id="tti-years" kicker="출생 연도" title={`${animal}띠 출생 연도`}
          desc="사주에서 띠(연주)는 설날이 아니라 입춘(2월 4일 무렵)을 기준으로 바뀌어요. 1월~입춘 전에 태어났다면 앞 해의 띠일 수 있어요." />
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {years.map((y) => <li key={y} className="tag bg-paper-2 px-3 py-1.5 text-[15px] text-ink-2">{y}년</li>)}
        </ul>
      </section>

      <section className="card mt-4" aria-labelledby="tti-rel">
        <SectionHead id="tti-rel" kicker="띠 × 정미년" title={`${animal}띠와 ${YEAR_CODE}년 미(未)의 관계`} />
        {rel.length ? (
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {rel.map((k) => (
              <li key={k} className="rounded-2xl bg-paper-2/60 px-4 py-3">
                <p className="m-0 text-[17px] font-extrabold">{b}·미 {relLabel(k)}</p>
                <p className="m-0 mt-1 text-[16px] text-ink-2">{RELATION_DESC[k]}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 rounded-2xl bg-paper-2/60 px-4 py-3 text-[16px]">{b}와 미 사이에는 합·충·형 같은 두드러진 관계가 없어요. 띠보다 일간과 정미년 천간의 관계를 중심으로 보는 것이 좋아요.</p>
        )}
        <p className="m-0 mt-3 text-[14px] text-muted">띠는 사주 여덟 글자 중 한 글자(연지)만 본 것이에요. 같은 띠라도 일주와 대운에 따라 한 해가 크게 달라져요.</p>
        <a href={href(`${NEW_YEAR}/`)} className="btn-primary mt-4 w-full">내 생년월일로 {NEW_YEAR} 신년운세 보기</a>
      </section>

      <section className="card mt-4" aria-labelledby="tti-fortune">
        <SectionHead id="tti-fortune" kicker={`${animal}띠 ${NEW_YEAR}년 운세`} title={`${animal}띠의 ${YEAR_CODE}년, 이렇게 흘러가요`} />
        <div className="grid gap-4">
          {([['total', '총운'], ['wealth', '재물운'], ['love', '연애운'], ['health', '건강운']] as const).map(([k, label]) => (
            <div key={k}>
              <h3 className="m-0 flex items-center gap-2 text-[18px] font-extrabold">
                <span className="h-2.5 w-2.5 rounded-full bg-ju" aria-hidden />{label}
              </h3>
              <p className="m-0 mt-1.5 text-[16.5px] leading-[1.8] text-ink-2">{TTI_2027[b][k]}</p>
            </div>
          ))}
        </div>
        <p className="m-0 mt-4 text-[14px] text-muted">띠로 보는 운세는 태어난 해 한 글자만 본 큰 흐름이에요. 생년월일을 넣으면 내 일간 기준으로 더 자세히 볼 수 있어요.</p>
      </section>


      <section className="mt-6" aria-labelledby="tti-ilju">
        <SectionHead id="tti-ilju" kicker={`${b}(${BRANCH_HANJA[b]})를 일지로 가진 일주`} title={`${animal}의 자리에 선 일주 5가지`}
          desc={`일지가 ${b}인 일주예요. 태어난 날의 일주가 이 중 하나라면 성격 풀이를 확인해 보세요.`} />
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
          {iljus.map((c) => (
            <li key={c}>
              <a href={href(iljuPath(c))} className="card flex h-full gap-3 !p-4 text-ink no-underline hover:-translate-y-0.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-paper-2 text-[16px] font-extrabold" style={{ color: `var(--${ELEMENT_VAR[STEM_ELEMENT[c[0] as Stem]]}-deep)` }}>{c}</span>
                <span>
                  <span className="block text-[17px] font-extrabold">{c}일주</span>
                  <span className="mt-0.5 block text-[14.5px] text-ink-2">{data.ilju[c].modeB.title}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <nav className="card mt-4" aria-label="다른 띠">
        <h2 className="h-serif m-0 text-[20px] font-black">다른 띠 보기</h2>
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
          {BRANCHES.filter((x) => x !== b).map((x) => (
            <li key={x}><a href={href(ttiPath(x))} className="chip no-underline">{BRANCH_ANIMAL[x]}띠</a></li>
          ))}
        </ul>
      </nav>
    </Shell>
  );
}

/* ---------- 칼럼 ---------- */

const COLUMN_GROUPS = [
  { title: '사주 기초', desc: '천간·지지와 오행부터 일주, 십신, 대운·세운, 사주를 현실에서 쓰는 법까지 순서대로 읽어요.', from: 0, to: 5 },
  { title: '생활 속 사주', desc: '돈 버는 방식, 연애 스타일, 꿈해몽, 2027년 삼재, 궁합 좋은 일주처럼 궁금한 것부터 골라 읽어요.', from: 5, to: COLUMNS.length },
];

export function ColumnsIndexPage() {
  return (
    <Shell crumbs={[['columns/', '사주 칼럼']]}>
      <PageTitle kicker="읽을거리" title={`사주 칼럼 ${COLUMNS.length}편 — 기초부터 돈·연애·꿈해몽·궁합까지`}
        lead="처음이라면 사주 기초 5편을 순서대로, 궁금한 주제가 있다면 생활 속 사주에서 골라 읽어 보세요." />
      {COLUMN_GROUPS.map((g) => (
        <section key={g.title} className="mt-8" aria-labelledby={`cg-${g.from}`}>
          <h2 id={`cg-${g.from}`} className="m-0 text-[19px] font-extrabold">{g.title}</h2>
          <p className="m-0 mt-1 text-[15px] text-muted">{g.desc}</p>
          <ol className="m-0 mt-3 grid list-none gap-3 p-0" start={g.from + 1}>
            {COLUMNS.slice(g.from, g.to).map((c, k) => (
              <li key={c.slug}>
                <a href={href(columnPath(c.slug))} className="card block text-ink no-underline hover:-translate-y-0.5">
                  <p className="kicker m-0">칼럼 {g.from + k + 1}</p>
                  <h3 className="h-serif m-0 mt-1 text-[21px] leading-snug font-black">{c.title}</h3>
                  <p className="m-0 mt-2 text-[15.5px] text-ink-2">{c.desc}</p>
                </a>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <Cta />
    </Shell>
  );
}

export function ColumnPage({ col }: { col: Column }) {
  const n = COLUMNS.indexOf(col) + 1;
  return (
    <Shell crumbs={[['columns/', '사주 칼럼'], [columnPath(col.slug), `칼럼 ${n}`]]}>
      <article className="max-w-[760px]">
        <header className="pt-5 pb-2">
          <p className="kicker m-0">칼럼 {n} · {col.keywords.join(' · ')}</p>
          <h1 className="h-serif m-0 mt-1 text-[28px] leading-snug font-black sm:text-[34px]">{col.title}</h1>
          <p className="m-0 mt-3 text-[17px] text-ink-2">{col.desc}</p>
        </header>
        {col.intro?.map((p, j) => <p key={j} className="m-0 mt-3 text-[17px] leading-[1.85]">{p}</p>)}
        <nav className="card mt-5 !p-5" aria-labelledby="toc">
          <p id="toc" className="m-0 text-[15px] font-extrabold">목차</p>
          <ol className="m-0 mt-2 grid gap-1 pl-5 text-[15.5px]">
            {col.sections.map((s, i) => <li key={s.h2}><a href={`#s${i + 1}`} className="text-ink-2">{s.h2}</a></li>)}
          </ol>
        </nav>
        {col.sections.map((s, i) => (
          <section key={s.h2} className="mt-8">
            <h2 id={`s${i + 1}`} className="h-serif m-0 text-[23px] leading-snug font-black">{s.h2}</h2>
            {s.paras.map((p, j) => <p key={j} className="m-0 mt-3 text-[17px] leading-[1.85]">{p}</p>)}
            {s.table && (
              <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-card">
                <table className="w-full border-collapse text-center text-[15.5px]">
                  <caption className="px-4 pt-3 text-left text-[14px] font-bold text-muted">{s.table.caption}</caption>
                  <thead><tr>{s.table.head.map((h) => <th key={h} scope="col" className="border-b border-line px-3 py-2.5 font-extrabold">{h}</th>)}</tr></thead>
                  <tbody>
                    {s.table.rows.map((r) => (
                      <tr key={r.join()} className="border-b border-line/60 last:border-0">
                        {r.map((c, k) => <td key={k} className={`px-3 py-2 ${k === 0 ? 'font-bold' : ''}`}>{c}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {i === 2 && <AdSlot slot="columnMiddle" label="칼럼 중간 광고" isStatic />}
          </section>
        ))}
        {col.tool && (
          <p className="m-0 mt-6 text-[17px] font-bold">
            <a href={href(col.tool[0])} className="text-ju-deep underline-offset-4 hover:underline" data-column-tool>{col.tool[1]}</a>
          </p>
        )}
        <p className={`m-0 ${col.tool ? 'mt-3' : 'mt-6'} text-[17px] font-bold`}>
          <a href={href('saju/')} className="text-ju-deep underline-offset-4 hover:underline">무료 사주 보러 가기 →</a>
        </p>
        <section className="card mt-8" aria-label="자주 묻는 질문">
          <p className="h-serif m-0 mb-3 text-[20px] font-black">자주 묻는 질문</p>
          <Faq items={col.faq} />
        </section>
        <Cta />
        <nav className="mt-4 grid gap-3 sm:grid-cols-2" aria-label="관련 칼럼">
          {col.related.map((slug) => {
            const r = COLUMNS.find((c) => c.slug === slug)!;
            return (
              <a key={slug} href={href(columnPath(slug))} className="card block text-ink no-underline">
                <p className="kicker m-0">관련 칼럼</p>
                <p className="h-serif m-0 mt-1 text-[18px] font-black">{r.title}</p>
              </a>
            );
          })}
        </nav>
      </article>
    </Shell>
  );
}

/* ---------- 정책 페이지 ---------- */

function Prose({ children }: { children: ReactNode }) {
  return <div className="card mt-4 grid gap-3 text-[16.5px] leading-[1.8] [&_h2]:h-serif [&_h2]:m-0 [&_h2]:mt-4 [&_h2]:text-[21px] [&_h2]:font-black [&_p]:m-0 [&_ul]:m-0 [&_ul]:pl-5">{children}</div>;
}

export function AboutPage() {
  return (
    <Shell crumbs={[['about/', '사이트 소개']]}>
      <PageTitle kicker="About" title={`${SITE_NAME} 소개`} />
      <Prose>
        <p>{SITE_NAME}는 가입 없이 누구나 무료로 쓰는 사주 사이트예요. 생년월일을 넣으면 사주 원국, 오행 균형, 십신, 대운을 계산하고, 같은 결과를 두 가지 말투로 보여 줘요. 이름처럼 한 사주의 양면, 아픈 데와 좋은 데를 같이 봐요. 궁합, 별자리, 꿈해몽 사전도 무료로 열어 두었어요.</p>
        <h2>두 가지 모드</h2>
        <ul>
          <li><b>{MODE_NAME.A}</b> — 원국·오행·십신·대운을 근거로 돌려 말하지 않고, 조심할 점과 현실적인 해결책 하나를 같이 짚어 줘요.</li>
          <li><b>{MODE_NAME.B}</b> — 같은 사주를 강점으로 읽고, 지금 할 수 있는 작은 행동과 응원 한 줄을 건네요.</li>
        </ul>
        <h2>운영 원칙</h2>
        <ul>
          <li>모든 계산은 이용자의 브라우저 안에서만 이루어집니다. 생년월일을 서버로 보내거나 저장하지 않습니다.</li>
          <li>만세력은 한국천문연구원(KASI) 정본 데이터 기반의 공개 라이브러리 manseryeok을 사용합니다.</li>
          <li>풀이 문장은 직접 작성한 데이터만 사용하며, 단정적인 저주나 불안을 부추기는 표현을 쓰지 않습니다.</li>
          <li>사이트 운영비는 광고(Google AdSense)로 충당할 예정입니다. 유료 결제나 회원가입은 없습니다.</li>
        </ul>
        <h2>면책</h2>
        <p>{DISCLAIMER}</p>
      </Prose>
    </Shell>
  );
}

export function PrivacyPage() {
  return (
    <Shell crumbs={[['privacy/', '개인정보처리방침']]}>
      <PageTitle kicker="Privacy" title="개인정보처리방침" lead={`시행일: ${NEW_YEAR - 1}년 12월 19일 (광고 게재 시점 표현 정리)`} />
      <Prose>
        <h2>1. 수집하는 개인정보</h2>
        <p>{SITE_NAME}(이하 &quot;사이트&quot;)는 회원가입이 없으며 이름, 연락처 등 개인정보를 수집하지 않습니다. 다만 방문 통계(4항)와, 광고가 게재되는 경우 광고(3항)를 위해 Google 서비스가 쿠키 등으로 방문 정보를 자동 수집할 수 있습니다.</p>
        <h2>2. 생년월일 처리 방식</h2>
        <p>생년월일, 태어난 시간, 성별(궁합의 상대방 생년월일 포함)은 이용자의 브라우저 안에서만 계산에 사용됩니다. 이 정보는 서버로 전송되지 않으며, 쿠키나 브라우저 저장소(localStorage 등)에도 저장되지 않습니다. 페이지를 닫으면 사라집니다. 결과 공유 링크에는 일주(예: 갑자) 두 글자와 풀이 모드만 담기며 생년월일은 포함되지 않습니다.</p>
        <h2>3. 광고와 쿠키</h2>
        <p>사이트는 운영비 마련을 위해 Google AdSense 광고를 게재할 수 있습니다. 현재는 광고 게재를 준비하는 단계로, 광고 심사를 위한 AdSense 스크립트만 불러오고 있으며 화면에 광고 자리는 아직 열지 않았습니다. 광고가 게재되면 Google을 비롯한 제3자 광고 사업자는 쿠키를 사용하여 이용자의 이 사이트 및 다른 사이트 방문 기록을 바탕으로 광고를 제공할 수 있습니다. 이용자는 <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Google 광고 설정</a>에서 맞춤 광고를 끌 수 있으며, Google의 광고 쿠키 사용에 관한 자세한 내용은 <a href="https://policies.google.com/technologies/ads" rel="noopener noreferrer" target="_blank">Google 광고 정책</a>에서 확인할 수 있습니다.</p>
        <h2>4. 방문 통계 (Google Analytics)</h2>
        <p>사이트는 어떤 페이지가 많이 읽히는지 등 방문 통계를 파악해 서비스를 개선하려고 Google LLC의 Google Analytics 4를 사용합니다. Google Analytics는 쿠키(_ga 등)를 이용해 방문한 페이지 주소, 유입 경로, 브라우저·기기 종류, 화면 크기, 대략적인 지역(국가·도시 수준), 방문 시각 같은 정보를 수집하며, 이 정보는 개인을 식별하지 않는 통계 형태로만 확인합니다. IP 주소는 Google Analytics 4에서 저장되지 않습니다.</p>
        <p>생년월일, 태어난 시간, 성별 등 이용자가 입력한 값은 Google Analytics로 보내지 않습니다. 사이트 주소에도 입력값이 들어가지 않으므로(공유 링크에는 일주 두 글자와 풀이 모드만 담김) 페이지 주소를 통해 입력값이 전달되는 일도 없습니다.</p>
        <p>수집된 정보는 Google Analytics의 데이터 보관 기간 설정에 따라 보관된 뒤 삭제됩니다. 통계 수집을 원하지 않으면 브라우저 설정에서 쿠키를 차단하거나 <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer" target="_blank">Google Analytics 차단 브라우저 부가기능</a>을 설치하면 됩니다. Google의 정보 처리 방식은 <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">Google 파트너 사이트 데이터 사용 안내</a>에서 확인할 수 있습니다.</p>
        <h2>5. 외부 리소스</h2>
        <p>사이트 글꼴(Pretendard)은 사이트 서버에서 직접 제공하며 외부 글꼴 서비스를 쓰지 않습니다. 사이트가 불러오는 외부 스크립트는 광고(Google AdSense, 현재 게재 준비 중)와 방문 통계(Google Analytics)뿐이며, 이 스크립트를 포함해 생년월일 등 입력 정보를 외부로 전달하는 리소스는 없습니다.</p>
        <h2>6. 문의</h2>
        <p>개인정보 관련 문의는 <a href={href('contact/')}>문의 페이지</a>를 이용해 주세요.</p>
        <h2>7. 변경</h2>
        <p>이 방침이 바뀌는 경우 이 페이지에 시행일과 함께 공지합니다.</p>
      </Prose>
    </Shell>
  );
}

/** 없는 주소 — GitHub Pages가 어느 경로에서든 루트 404.html을 보여 주므로 링크·이미지는 모두 절대 경로(href) */
export function NotFoundPage() {
  return (
    <Shell noAd>
      <section className="mx-auto max-w-[560px] py-10 text-center sm:py-16" aria-labelledby="nf-title">
        <img src={href('mascot/direct-256.webp')} alt="" width={128} height={128} className="mx-auto block h-32 w-32 rounded-full bg-ju-soft p-3" />
        <p className="kicker m-0 mt-6">404</p>
        <h1 id="nf-title" className="m-0 mt-1 text-[28px] leading-tight font-extrabold tracking-[-0.04em] sm:text-[34px]">찾으시는 페이지가 없어요</h1>
        <p className="m-0 mt-3 text-[17px] text-ink-2">주소가 바뀌었거나 잘못 입력됐을 수 있어요. 아래에서 가고 싶은 곳을 골라 주세요.</p>
        <div className="mt-7 grid gap-2.5">
          <a href={href('')} className="btn-primary w-full no-underline" id="nf-home">홈으로 가기</a>
          <a href={`${href('')}#sec-today`} className="btn-ghost w-full no-underline" id="nf-today">오늘의 운세 보기</a>
          <a href={href(`${NEW_YEAR}/`)} className="btn-ghost w-full no-underline" id="nf-newyear">{NEW_YEAR} 신년운세 보기</a>
        </div>
      </section>
    </Shell>
  );
}

export function TermsPage() {
  return (
    <Shell crumbs={[['terms/', '이용약관']]}>
      <PageTitle kicker="Terms" title="이용약관" lead={`시행일: ${NEW_YEAR - 1}년 12월 12일`} />
      <Prose>
        <h2>1. 목적</h2>
        <p>이 약관은 {SITE_NAME}(이하 &quot;사이트&quot;)가 제공하는 무료 사주, 신년운세, 궁합, 별자리, 꿈해몽, 행운 번호 등 모든 서비스(이하 &quot;서비스&quot;)를 이용하는 데 필요한 기본 사항을 정합니다.</p>
        <h2>2. 서비스 이용</h2>
        <p>서비스는 회원가입 없이 누구나 무료로 이용할 수 있습니다. 이용자는 이 페이지를 확인할 수 있는 상태에서 서비스를 이용하는 것으로 이 약관에 동의한 것으로 봅니다.</p>
        <h2>3. 생년월일 등 입력 정보</h2>
        <p>이용자가 입력한 생년월일, 태어난 시간, 성별, 궁합 상대방의 생년월일은 이용자의 브라우저 안에서만 계산에 쓰이며, <strong>사이트 서버로 전송되거나 서버에 저장되지 않습니다.</strong> 쿠키나 브라우저 저장소에도 남기지 않으므로 페이지를 닫으면 사라집니다. 공유 링크에는 일주 두 글자와 풀이 모드만 담깁니다. 자세한 내용은 <a href={href('privacy/')}>개인정보처리방침</a>을 확인해 주세요.</p>
        <h2>4. 풀이 내용의 성격</h2>
        <p>서비스가 보여 주는 사주 풀이, 점수, 운세, 궁합, 꿈해몽 등은 전통 명리 이론과 사이트가 정한 계산 방식에 따른 참고용 콘텐츠입니다. 미래를 보장하거나 예언하지 않으며, 의료·법률·투자·진로 등 중요한 결정을 대신할 수 없습니다. 이런 결정은 반드시 해당 분야 전문가와 상의해 주세요.</p>
        <h2>5. 콘텐츠 권리</h2>
        <p>사이트의 풀이 문장, 칼럼, 디자인, 캐릭터 이미지에 대한 권리는 사이트에 있습니다. 개인적인 감상과 공유(점수 카드 이미지를 SNS에 올리거나 링크를 보내는 것 등)는 자유롭게 할 수 있지만, 사이트 콘텐츠를 대량으로 복제하거나 상업적으로 다시 배포하는 것은 허용하지 않습니다.</p>
        <h2>6. 금지 행위</h2>
        <ul>
          <li>자동화 도구로 페이지를 과도하게 요청해 서비스 운영을 방해하는 행위</li>
          <li>사이트를 사칭하거나 풀이 결과를 조작해 다른 사람을 속이는 행위</li>
          <li>광고를 부정하게 클릭하거나 클릭을 유도하는 행위</li>
        </ul>
        <h2>7. 광고</h2>
        <p>사이트는 운영비 마련을 위해 Google AdSense 광고를 게재할 수 있습니다. 광고 내용과 광고주가 제공하는 상품·서비스에 대한 책임은 해당 광고주에게 있습니다.</p>
        <h2>8. 서비스 변경과 중단</h2>
        <p>사이트는 서비스의 내용이나 계산 방식을 개선하기 위해 바꿀 수 있으며, 점검이나 운영상 사정으로 서비스 일부 또는 전체를 중단할 수 있습니다. 무료 서비스이므로 변경이나 중단으로 인한 손해에 대해서는 법령이 정한 경우를 제외하고 책임을 지지 않습니다.</p>
        <h2>9. 면책</h2>
        <p>{DISCLAIMER}</p>
        <h2>10. 약관 변경과 문의</h2>
        <p>이 약관이 바뀌는 경우 이 페이지에 시행일과 함께 공지합니다. 문의는 <a href={href('contact/')}>문의 페이지</a>를 이용해 주세요.</p>
      </Prose>
    </Shell>
  );
}

export function ContactPage() {
  return (
    <Shell crumbs={[['contact/', '문의']]}>
      <PageTitle kicker="Contact" title="문의" />
      <Prose>
        <p>사이트 이용, 오류 제보, 제휴 문의는 아래 이메일로 보내 주세요. 사주 풀이 개별 상담은 제공하지 않습니다.</p>
        {CONTACT_EMAIL ? (
          <p className="text-[20px] font-extrabold"><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
        ) : (
          <p className="text-[18px] font-extrabold">
            <a href="https://github.com/v5w5bh4h4t-coder/saju-webapp/issues" rel="noopener noreferrer" target="_blank">GitHub 이슈로 문의하기</a>
          </p>
        )}
        <p className="text-[14px] text-muted">문의 메일에 생년월일 등 민감한 개인정보는 적지 않아도 됩니다.</p>
      </Prose>
    </Shell>
  );
}
