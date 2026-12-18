/**
 * 3단계 정적 페이지 — 별자리 12개 + 목록, 궁합, 꿈해몽 사전.
 * 별자리·꿈 문장은 zodiac-data.json / dream-dictionary-data.json에서 온다.
 */
import { Island } from './island';
import { MODE_NAME, NEW_YEAR, href } from '../config';
import { DreamApp } from '../components/Dream';
import { GunghapApp } from '../components/Gunghap';
import { TojeongApp } from '../components/Tojeong';
import { SamjaeApp } from '../components/Samjae';
import { columnPath } from '../content/columns';
import { TarotApp } from '../components/Tarot';
import { ElementChip, SectionHead } from '../components/ui';
import { SIXTY, STEM_ELEMENT, type Stem } from '../lib/constants';
import { DREAM_CATEGORIES, DREAM_SYMBOLS } from '../lib/dream';
import { sajuData } from '../lib/match';
import { iljuPath } from '../lib/slugs';
import { TAROT_CARDS } from '../lib/tarot';
import {
  ELEMENT_BRIDGE, ELEMENT_BRIDGE_NOTE, MATCH_LABEL, MATCH_NOTE, SIGNS, matchKind, zodiacPath, type MatchKind, type ZodiacSign,
} from '../lib/zodiac';
import { Cta, Dual, Faq, ModeToggle, PageTitle, Shell } from './pages';

/* ---------- 별자리 ---------- */

export function ZodiacIndexPage() {
  return (
    <Shell current="zodiac" crumbs={[['zodiac/', '별자리 운세']]}>
      <PageTitle kicker="12별자리" title="별자리 운세 — 성격 · 궁합 · 행운 색"
        lead="양력 생일로 정해지는 내 별자리. 12별자리의 성격과 잘 맞는 별자리, 행운의 색·숫자를 정리했어요. 사주와 같이 보면 더 재밌어요." />
      <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
        {SIGNS.map((s) => (
          <li key={s.id}>
            <a href={href(zodiacPath(s))} className="card flex h-full flex-col !p-5 text-ink no-underline transition hover:-translate-y-0.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-paper-2 text-[26px]" aria-hidden>{s.symbol}</span>
              <span className="mt-3 text-[18px] font-extrabold">{s.name}</span>
              <span className="text-[13.5px] text-muted">{s.dates}</span>
              <span className="mt-2 text-[14px] font-semibold text-ink-2">{s.element} · {s.keywords.strength.join(' · ')}</span>
            </a>
          </li>
        ))}
      </ul>
      <section className="card mt-6" aria-labelledby="z-elements">
        <SectionHead id="z-elements" kicker="4원소" title="별자리 원소와 사주 오행" desc="별자리는 불·흙·공기·물 네 원소로 나뉘어요. 사주의 오행과 비슷한 결이 있어서 같이 보면 재밌어요." />
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
          {(['불', '흙', '공기', '물'] as const).map((el) => (
            <li key={el} className="soft">
              <p className="m-0 text-[16px] font-extrabold">{el}의 별자리 · {SIGNS.filter((s) => s.element === el).map((s) => s.name).join(', ')}</p>
              <p className="m-0 mt-1 text-[15px] text-ink-2">{ELEMENT_BRIDGE_NOTE[el]}</p>
            </li>
          ))}
        </ul>
      </section>
      <Cta />
    </Shell>
  );
}

export function ZodiacPage({ sign: z }: { sign: ZodiacSign }) {
  const idx = SIGNS.indexOf(z);
  const prev = SIGNS[(idx + 11) % 12], next = SIGNS[(idx + 1) % 12];
  const groups = (['same', 'good', 'neutral', 'tension'] as MatchKind[]).map((k) => [k, SIGNS.filter((s) => s !== z && matchKind(z.element, s.element) === k)] as const)
    .filter(([, list]) => list.length);
  const iljus = SIXTY.filter((c) => ELEMENT_BRIDGE[z.element].includes(STEM_ELEMENT[c[0] as Stem]));
  const data = sajuData();
  return (
    <Shell current="zodiac" crumbs={[['zodiac/', '별자리 운세'], [zodiacPath(z), z.name]]}>
      <header className="pt-7 pb-3 text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] bg-paper-2 text-[44px]" aria-hidden>{z.symbol}</span>
        <p className="kicker m-0 mt-4">{z.dates} · {z.element}의 별자리 · 수호성 {z.ruler}</p>
        <h1 className="m-0 mt-1 text-[30px] leading-snug font-extrabold tracking-[-0.04em] sm:text-[38px]">{z.name} 운세 · 성격 · 궁합</h1>
        <Dual className="m-0 mt-3 text-[20px] font-extrabold text-ju" a={z.modeA.title} b={<span className="text-cheong">{z.modeB.title}</span>} />
      </header>
      <ModeToggle />

      <section className="card mt-2" aria-labelledby="z-line">
        <SectionHead id="z-line" kicker={`${z.name} 한 줄`} title={`${z.name}는 이런 사람`} />
        <Dual className="m-0 text-[18px] leading-[1.75]" a={z.modeA.line} b={z.modeB.line} />
        <ul className="m-0 mt-5 grid list-none gap-2 p-0">
          {z.keywords.personality.map((k) => <li key={k} className="soft !py-3 text-[16px] font-semibold">· {k}</li>)}
        </ul>
        <p className="m-0 mt-4 flex flex-wrap gap-2">
          {z.keywords.strength.map((k) => <span key={k} className="tag bg-cheong-soft px-3 py-1 text-cheong-deep">강점 #{k}</span>)}
          {z.keywords.caution.map((k) => <span key={k} className="tag bg-ju-soft px-3 py-1 text-ju-deep">주의 #{k}</span>)}
        </p>
      </section>

      <div className="only-a">
        <aside className="mt-4 rounded-[24px] bg-ju-soft p-6">
          <h2 className="m-0 text-[15px] font-bold text-ju-deep">조심할 점</h2>
          <p className="m-0 mt-1 text-[17px] font-semibold">{z.modeA.caution}</p>
          <h2 className="m-0 mt-5 text-[15px] font-bold text-ju-deep">오늘 해 볼 것</h2>
          <p className="m-0 mt-1 text-[17px] font-semibold">{z.modeA.solution}</p>
        </aside>
      </div>
      <div className="only-b">
        <aside className="mt-4 rounded-[24px] bg-cheong-soft p-6">
          <h2 className="m-0 text-[15px] font-bold text-cheong-deep">지금 할 수 있는 작은 행동</h2>
          <p className="m-0 mt-1 text-[17px] font-semibold">{z.modeB.action}</p>
          <p className="m-0 mt-5 text-[19px] font-extrabold text-cheong">“{z.modeB.cheerLine}”</p>
        </aside>
      </div>

      <section className="card mt-4" aria-labelledby="z-lucky">
        <SectionHead id="z-lucky" kicker="행운" title={`${z.name}의 행운 색 · 숫자 · 요일`} />
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 text-center">
          {[['행운 색', z.lucky.color], ['행운 숫자', String(z.lucky.number)], ['행운 요일', z.lucky.day]].map(([k, v]) => (
            <li key={k} className="soft"><p className="m-0 text-[13px] font-bold text-muted">{k}</p><p className="m-0 mt-1 text-[20px] font-extrabold">{v}</p></li>
          ))}
        </ul>
      </section>


      <section className="card mt-4" aria-labelledby="z-match">
        <SectionHead id="z-match" kicker="별자리 궁합" title={`${z.name}와 잘 맞는 별자리`} desc="원소끼리의 관계로 본 궁합이에요. 사람 궁합은 사주 일주로도 볼 수 있어요." />
        <ul className="m-0 grid list-none gap-3 p-0">
          {groups.map(([k, list]) => (
            <li key={k} className="soft">
              <p className="m-0 text-[16px] font-extrabold">{MATCH_LABEL[k]} · {list.map((s) => <a key={s.id} href={href(zodiacPath(s))} className="mr-1.5 text-ink">{s.name}</a>)}</p>
              <p className="m-0 mt-1 text-[15px] text-ink-2">{MATCH_NOTE[k]}</p>
            </li>
          ))}
        </ul>
        <a href={href('gunghap/')} className="btn-primary mt-5 w-full">사주로 궁합 무료로 보기</a>
      </section>

      <section className="card mt-4" aria-labelledby="z-ilju">
        <SectionHead id="z-ilju" kicker="사주로 이어 보기" title={`${z.name}와 결이 닮은 일주`} desc={ELEMENT_BRIDGE_NOTE[z.element]} />
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {iljus.map((c) => (
            <li key={c}>
              <a href={href(iljuPath(c))} className="chip gap-1.5 no-underline" title={data.ilju[c]?.modeB.title}>
                <ElementChip el={STEM_ELEMENT[c[0] as Stem]} />{c}일주
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="card mt-4" aria-labelledby="z-share">
        <SectionHead id="z-share" kicker="공유용 한 줄" title={`${z.name}를 한 줄로`} />
        <figure className="m-0 rounded-[20px] bg-ink p-6 text-center text-white">
          <blockquote className="m-0 text-[19px] leading-snug font-extrabold">{z.shareLine}</blockquote>
        </figure>
      </section>

      <nav className="mt-4 flex justify-between gap-2 text-[15px] font-bold" aria-label="다른 별자리">
        <a href={href(zodiacPath(prev))} className="text-ink-2">← {prev.name}</a>
        <a href={href('zodiac/')} className="text-ink-2">12별자리 전체</a>
        <a href={href(zodiacPath(next))} className="text-ink-2">{next.name} →</a>
      </nav>
      <Cta />
    </Shell>
  );
}

/* ---------- 궁합 ---------- */

export const GUNGHAP_FAQ = [
  { q: '궁합 점수는 어떻게 계산하나요?', a: '두 사람의 일주(태어난 날의 간지)를 계산한 뒤, 일간 오행이 서로 생해 주는지·눌러 주는지, 일간끼리 천간합이 드는지, 일지끼리 합·충이 있는지, 서로 부족한 오행을 채워 주는지를 따져 60~99점으로 옮겨요.' },
  { q: '태어난 시간을 몰라도 되나요?', a: '네. 궁합은 일주 중심으로 보기 때문에 생년월일만 있으면 돼요.' },
  { q: '점수가 낮으면 안 맞는 사이인가요?', a: '아니에요. 점수는 두 사람의 기운이 어떻게 만나는지를 숫자로 옮긴 참고용이에요. 낮은 점수는 서로 다른 점이 많다는 뜻이지, 인연이 아니라는 뜻이 아니에요.' },
  { q: '띠별 궁합은 일주 궁합과 뭐가 달라요?', a: '띠별 궁합은 태어난 해의 띠(연지)끼리 육합·삼합·충·원진 같은 관계를 보고 점수를 내요. 생년월일 없이 띠만 알아도 볼 수 있어서 가볍게 보기 좋고, 일주 궁합은 태어난 날까지 반영해서 더 개인적인 풀이가 나와요.' },
  { q: '상대 생년월일이 저장되나요?', a: '아니요. 두 사람의 생년월일 모두 브라우저 안에서만 계산하고, 서버로 보내거나 저장하지 않아요.' },
];

export function GunghapPage() {
  return (
    <Shell current="gunghap" crumbs={[['gunghap/', '궁합']]}>
      <PageTitle kicker="생년월일 궁합 · 무료" title="궁합 무료로 보기"
        lead="두 사람 생년월일만 넣으면 일주로 궁합 점수와 한 줄 풀이를 보여 줘요. 직설 말투와 응원 말투 중에 골라서 읽을 수 있어요." />
      <p className="m-0 -mt-1 mb-4"><a href="#tti" className="chip no-underline" id="go-tti">생년월일 없이 띠별 궁합 보기 ↓</a></p>
      <Island id="gunghap-app"><GunghapApp /></Island>
      <section className="card mt-6" aria-labelledby="gh-how">
        <SectionHead id="gh-how" kicker="계산 방법" title="일주 궁합은 이렇게 봐요" />
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
          {[
            ['일간 관계', '내 일간 오행과 상대 일간 오행이 서로 생해 주는지, 같은 기운인지, 눌러 주는지 봐요.'],
            ['천간합', '갑·기, 을·경, 병·신, 정·임, 무·계처럼 짝을 이루는 일간이면 끌림이 큰 사이로 봐요.'],
            ['일지 관계', '배우자 자리인 일지끼리 육합·삼합이면 생활이 잘 맞고, 충이면 생활 방식이 정반대인 편이에요.'],
            ['오행 보완', '내가 부족한 오행을 상대가 넉넉히 가졌으면 서로 채워 주는 사이로 봐요.'],
          ].map(([h, t]) => (
            <li key={h} className="soft"><p className="m-0 text-[16px] font-extrabold">{h}</p><p className="m-0 mt-1 text-[15px] text-ink-2">{t}</p></li>
          ))}
        </ul>
      </section>
      <section className="card mt-4" aria-labelledby="gh-faq">
        <SectionHead id="gh-faq" kicker="자주 묻는 질문" title="궁합 FAQ" />
        <Faq items={GUNGHAP_FAQ} />
      </section>
      <section className="card mt-4" aria-labelledby="gh-more">
        <SectionHead id="gh-more" kicker="같이 보면 좋은" title="별자리 궁합도 궁금하다면" />
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {SIGNS.map((s) => <li key={s.id}><a href={href(zodiacPath(s))} className="chip no-underline"><span aria-hidden className="mr-1">{s.symbol}</span>{s.name}</a></li>)}
        </ul>
      </section>
      <Cta />
    </Shell>
  );
}

/* ---------- 토정비결 ---------- */

export const TOJEONG_FAQ = [
  { q: '토정비결은 어떻게 괘를 뽑나요?', a: '음력 생년월일과 보려는 해의 간지로 세 숫자를 만들어요. 상괘는 세는나이와 그해 태세수, 중괘는 음력 생월의 날수와 월건수, 하괘는 음력 생일과 그날 일진수를 더해 각각 8·6·3으로 나눈 나머지예요. 그래서 모두 144괘가 나와요.' },
  { q: '양력 생일만 알아도 되나요?', a: '네. 양력으로 넣으면 음력으로 바꿔서 계산해요. 음력 생일을 알면 음력을 골라 넣어도 되고, 윤달생이면 윤달 칸을 체크해 주세요. 괘를 뽑을 때 윤달은 평달로 봐요.' },
  { q: '해마다 괘가 바뀌나요?', a: '네. 나이와 그해의 간지, 그해 음력 날짜의 일진이 달라지니 해마다 다른 괘가 나와요. 12월에는 다가오는 해의 괘를 보여 줘요.' },
  { q: '생년월일이 저장되나요?', a: '아니요. 브라우저 안에서만 계산하고 서버로 보내거나 저장하지 않아요. 공유 문구에도 괘 번호와 괘 이름만 들어가요.' },
];

export function TojeongPage() {
  return (
    <Shell crumbs={[['tojeong/', '토정비결']]}>
      <PageTitle kicker={`${NEW_YEAR} 토정비결 · 무료`} title={`${NEW_YEAR} 토정비결 보기`}
        lead="생년월일을 넣으면 올해의 괘와 괘 풀이, 달마다 한 줄 운세가 나와요. 같은 괘를 직설 말투와 응원 말투로 골라 읽을 수 있어요." />
      <Island id="tojeong-app"><TojeongApp /></Island>
      <section className="card mt-6" aria-labelledby="tj-how">
        <SectionHead id="tj-how" kicker="계산 방법" title="괘는 세 숫자로 만들어져요" />
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-3">
          {[
            ['상괘 (1~8)', '세는나이에 그해 간지의 선천수(태세수)를 더해 8로 나눠요. 한 해의 큰 기운을 봐요.'],
            ['중괘 (1~6)', '그해 내 음력 생월이 큰달(30)인지 작은달(29)인지에 그 달 간지의 수를 더해 6으로 나눠요. 마음 쓸 분야를 봐요.'],
            ['하괘 (1~3)', '음력 생일에 그해 그날의 일진 수를 더해 3으로 나눠요. 한 해의 마무리를 봐요.'],
          ].map(([h, t]) => (
            <li key={h} className="soft"><p className="m-0 text-[16px] font-extrabold">{h}</p><p className="m-0 mt-1 text-[15px] text-ink-2">{t}</p></li>
          ))}
        </ul>
      </section>
      <section className="card mt-4" aria-labelledby="tj-faq">
        <SectionHead id="tj-faq" kicker="자주 묻는 질문" title="토정비결 FAQ" />
        <Faq items={TOJEONG_FAQ} />
      </section>
      <Cta />
    </Shell>
  );
}

/* ---------- 삼재 확인 ---------- */

export const SAMJAE_FAQ = [
  { q: '삼재는 어떻게 정해지나요?', a: '태어난 해의 띠로 정해요. 원숭이·쥐·용띠는 호랑이·토끼·용의 해, 호랑이·말·개띠는 원숭이·닭·개의 해, 뱀·닭·소띠는 돼지·쥐·소의 해, 돼지·토끼·양띠는 뱀·말·양의 해에 삼재를 맞아요. 3년 중 첫해가 들삼재, 둘째 해가 눌삼재, 셋째 해가 날삼재예요.' },
  { q: '1월이나 2월 초에 태어났으면 띠가 다른가요?', a: '사주에서는 입춘(보통 양력 2월 4일 무렵)에 해가 바뀌어요. 그래서 입춘 전에 태어났다면 앞 해의 띠로 봐요. 이 페이지는 생년월일로 입춘을 따져 띠를 정해요. 입춘 당일에 태어났다면 태어난 시각에 따라 띠가 달라질 수 있어요.' },
  { q: '삼재면 꼭 나쁜 일이 생기나요?', a: '아니요. 삼재는 띠 하나만 보는 방법이라 같은 해에 태어난 사람이 모두 같은 삼재를 맞아요. 사주 전체 흐름이 좋으면 별일 없이 지나가기도 하고, 오히려 일이 잘 풀리는 경우를 복삼재라고 불러요. 생활을 점검하는 계기 정도로 받아들이면 충분해요.' },
  { q: '생년월일이 저장되나요?', a: '아니요. 브라우저 안에서만 계산하고 서버로 보내거나 저장하지 않아요. 공유 문구에도 띠와 삼재 여부만 들어가요.' },
];

export function SamjaePage() {
  return (
    <Shell crumbs={[['samjae/', '삼재 확인']]}>
      <PageTitle kicker={`${NEW_YEAR} 삼재 확인 · 무료`} title="내 삼재 확인하기"
        lead={`생년월일을 넣으면 ${NEW_YEAR}년이 나에게 삼재인지, 들삼재·눌삼재·날삼재 중 어디인지와 풀이, 대비법을 알려 줘요. 다음 삼재가 언제인지도 같이 보여 줘요.`} />
      <Island id="samjae-app"><SamjaeApp /></Island>
      <section className="card mt-6" aria-labelledby="sj-how">
        <SectionHead id="sj-how" kicker="삼재 표" title="띠별로 삼재가 오는 해" />
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
          {[
            ['원숭이 · 쥐 · 용띠', '호랑이해 들삼재 → 토끼해 눌삼재 → 용해 날삼재'],
            ['호랑이 · 말 · 개띠', '원숭이해 들삼재 → 닭해 눌삼재 → 개해 날삼재'],
            ['뱀 · 닭 · 소띠', '돼지해 들삼재 → 쥐해 눌삼재 → 소해 날삼재'],
            ['돼지 · 토끼 · 양띠', '뱀해 들삼재 → 말해 눌삼재 → 양해 날삼재'],
          ].map(([h, t]) => (
            <li key={h} className="soft"><p className="m-0 text-[16px] font-extrabold">{h}</p><p className="m-0 mt-1 text-[15px] text-ink-2">{t}</p></li>
          ))}
        </ul>
        <p className="m-0 mt-4 text-[16px] font-bold">
          <a href={href(columnPath('samjae-2027'))} className="text-ju-deep underline-offset-4 hover:underline">칼럼: {NEW_YEAR}년 삼재 띠와 준비하는 법 →</a>
        </p>
      </section>
      <section className="card mt-4" aria-labelledby="sj-faq">
        <SectionHead id="sj-faq" kicker="자주 묻는 질문" title="삼재 FAQ" />
        <Faq items={SAMJAE_FAQ} />
      </section>
      <Cta />
    </Shell>
  );
}

/* ---------- 꿈해몽 ---------- */

export function DreamPage() {
  return (
    <Shell current="dream" crumbs={[['dream/', '꿈해몽']]}>
      <PageTitle kicker={`상징어 ${DREAM_SYMBOLS.length}개 · 무료`} title="꿈해몽 사전 — 상징어로 찾는 꿈풀이"
        lead={`${DREAM_CATEGORIES.join('·')}. 꿈에 나온 것을 단어로 찾으면 전통 풀이와 함께 ${MODE_NAME.A.replace(' 사주', '')}·${MODE_NAME.B.replace(' 사주', '')} 한 줄 풀이를 보여 줘요.`} />
      <Island id="dream-app"><DreamApp /></Island>
      <Cta />
    </Shell>
  );
}

/* ---------- 오늘의 타로 ---------- */

export const TAROT_FAQ = [
  { q: '정방향과 역방향은 뭐가 다른가요?', a: '카드가 바로 서 있으면 정방향, 거꾸로 나오면 역방향이에요. 역방향은 나쁜 카드라는 뜻이 아니라, 그 카드의 기운이 막혀 있거나 지나치거나 아직 덜 드러난 상태로 읽어요.' },
  { q: '하루에 여러 번 뽑아도 되나요?', a: '언제든 다시 뽑을 수 있어요. 다만 마음에 드는 카드가 나올 때까지 뽑기보다, 처음 끌린 카드의 조언을 하루 동안 떠올려 보는 쪽을 추천해요.' },
  { q: '어떤 카드로 보나요?', a: '타로 78장 중에서 큰 흐름을 보여 주는 메이저 아르카나 22장을 써요. 카드와 방향은 고르는 순간 무작위로 정해지고, 기록은 남기지 않아요.' },
];

export function TarotPage() {
  return (
    <Shell current="tarot" crumbs={[['tarot/', '오늘의 타로']]}>
      <PageTitle kicker="메이저 아르카나 22장 · 무료" title="오늘의 타로 — 한 장 뽑기"
        lead="카드 한 장으로 오늘의 흐름을 가볍게 짚어 봐요. 고른 카드가 뒤집히면서 키워드와 해석, 오늘의 조언이 나와요." />
      <Island id="tarot-app"><TarotApp /></Island>
      <section className="mt-10" aria-labelledby="tarot-all">
        <SectionHead kicker="카드 22장" title="메이저 아르카나 한눈에 보기" id="tarot-all" desc="정방향일 때의 키워드예요. 역방향이면 같은 기운이 막히거나 지나친 쪽으로 읽어요." />
        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {TAROT_CARDS.map((c) => (
            <li key={c.id} className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3">
              <span className="w-10 shrink-0 text-[14px] font-bold text-ju-deep">{c.numeral}</span>
              <span className="min-w-0">
                <span className="block text-[16px] font-extrabold">{c.name} <span className="text-[13px] font-semibold text-muted">{c.nameEn}</span></span>
                <span className="block text-[14px] text-ink-2">{c.upright.keywords.join(' · ')}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-10" aria-labelledby="tarot-faq">
        <SectionHead kicker="FAQ" title="자주 묻는 질문" id="tarot-faq" />
        <Faq items={TAROT_FAQ} />
      </section>
      <Cta />
    </Shell>
  );
}
