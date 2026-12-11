import { useState } from 'react';
import { BRANCH_ANIMAL, SIXTY, STEM_ELEMENT, STEM_HANJA, BRANCH_HANJA, ELEMENT_VAR, type Branch, type Stem } from '../lib/constants';
import { ELEMENT_STATE_LABEL, daeunReading, weakestElement } from '../lib/match';
import type { SajuResult } from '../lib/saju';
import { NEW_YEAR, href } from '../config';
import { iljuPath } from '../lib/slugs';
import { SectionHead } from './ui';

type Cat = '전체' | '사주' | '오늘의 운세' | '궁합' | '띠별';
const CATS: Cat[] = ['전체', '사주', '오늘의 운세', '궁합', '띠별'];

interface FeedItem {
  cat: Exclude<Cat, '전체'>;
  q: string;
  sub: string;
  answer?: string | null;
  target?: string;
  needsFull?: boolean;
  soon?: boolean;
  /** 다른 페이지로 가는 링크 */
  link?: string;
  tone: string;
}

/** 포스텔러식 카드 피드 + 카테고리 칩. 질문형 카드는 결과가 있으면 답을 미리 보여준다. */
export function Feed({ result, go }: { result: SajuResult | null; go: (id: string, needsFull?: boolean) => void }) {
  const [cat, setCat] = useState<Cat>('전체');
  const full = result?.full ?? null;
  const weak = full ? weakestElement(full.counts) : null;
  const dae = result ? daeunReading(result) : null;

  const items: FeedItem[] = [
    { cat: '오늘의 운세', q: '오늘, 나와 맞는 기운은?', sub: '오늘 일진과 내 일간으로 매일 바뀌는 오늘 점수', target: 'sec-today', tone: 'bg-ju text-white',
      answer: result ? `${result.ilju}일주 기준 오늘 점수 보기` : null },
    { cat: '사주', q: '내 사주에 어떤 기운이 부족할까?', sub: '오행 비율 차트 · 생극 오각형', target: 'sec-ohaeng', needsFull: true, tone: 'bg-cheong text-white',
      answer: weak ? `가장 적은 기운은 ${weak.element}(${full!.counts[weak.element]}개 · ${ELEMENT_STATE_LABEL[weak.state]})` : null },
    { cat: '사주', q: '썸·연애·재회, 내 연애 스타일은?', sub: '일주로 보는 연애 성향', target: 'sec-result', tone: 'bg-[#b4475a] text-white',
      answer: result ? `${result.ilju}일주의 연애 풀이 보기` : null },
    { cat: '사주', q: '재물·커리어, 돈과 일의 방향은?', sub: '재성·관성과 일주로 보는 재물·직업', target: 'sec-result', tone: 'bg-hwang text-white',
      answer: result ? `${result.ilju}일주의 재물·직업 풀이 보기` : null },
    { cat: '사주', q: '지금 내 대운은 어떤 흐름일까?', sub: '10년 단위 큰 흐름과 다음 대운', target: 'sec-daeun', needsFull: true, tone: 'bg-nam text-white',
      answer: dae ? `${dae.current.korean} 대운 · 일간과 ${dae.relation}의 관계` : null },
    { cat: '사주', q: '나를 움직이는 십신은?', sub: '월간·월지 중심의 강한 십신 2가지', target: 'sec-sipsin', needsFull: true, tone: 'bg-ink text-paper',
      answer: full ? full.topTenGods.join(' · ') : null },
    { cat: '오늘의 운세', q: `${NEW_YEAR} 정미년, 내 한 해는 어떨까?`, sub: '세운 정미와 내 사주로 보는 신년운세', link: `${NEW_YEAR}/`, tone: 'bg-ju-deep text-white', answer: '신년운세 보러 가기' },
    { cat: '궁합', q: '우리 둘, 일주로 보면 잘 맞을까?', sub: '일주 궁합 — 곧 열려요', soon: true, tone: 'bg-paper-2 text-ink' },
    { cat: '띠별', q: `${NEW_YEAR} 정미년, 내 띠와 양띠의 관계는?`, sub: '12띠별 정미년 합·충 정리', link: 'tti/', tone: 'bg-hwang text-white', answer: '띠별 운세 보러 가기' },
  ];
  const shown = items.filter((i) => cat === '전체' || i.cat === cat);

  return (
    <section id="sec-feed" aria-labelledby="feed-title" className="py-4">
      <SectionHead kicker="무엇이 궁금하세요?" title="고민별로 골라 보기" id="feed-title" />
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="카테고리">
        {CATS.map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {shown.map((it) => {
          const inner = (<>
            <span className={`tag ${it.tone}`}>{it.cat}</span>
            <span className="h-serif mt-2.5 text-[20px] leading-snug font-black">{it.q}</span>
            <span className="mt-1 text-[14px] text-muted">{it.sub}</span>
            <span className={`mt-auto pt-3 text-[15px] font-bold ${it.soon ? 'text-muted' : 'text-ju'}`}>
              {it.soon ? '준비 중' : it.answer && (!it.needsFull || full) ? `${it.answer} →` : '생년월일 넣고 확인하기 →'}
            </span>
          </>);
          const cls = 'card group flex min-h-[132px] flex-col items-start text-left text-ink no-underline transition enabled:hover:-translate-y-0.5 disabled:opacity-70';
          return it.link ? (
            <a key={it.q} href={href(it.link)} className={cls + ' hover:-translate-y-0.5'}>{inner}</a>
          ) : (
            <button key={it.q} type="button" disabled={it.soon} onClick={() => it.target && go(it.target, it.needsFull)} className={cls}>{inner}</button>
          );
        })}
      </div>
    </section>
  );
}

/** 청월당식 무료 풀이 섹션 — 60일주 도감 (데이터에 있는 일주만) */
export function FreeSection() {
  return (
    <section id="sec-free" aria-labelledby="free-title" className="py-4">
      <div className="card">
        <SectionHead kicker="전부 무료" title="무료 풀이" id="free-title"
          desc="생년월일 없이도 볼 수 있어요. 60일주 중 하나를 눌러 일주 풀이를 바로 확인해 보세요." />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-ju/30 bg-ju-soft p-4">
            <p className="m-0 tag bg-ju text-white">모드 A</p>
            <p className="h-serif m-0 mt-2 text-[19px] font-black">정통 팩폭 사주</p>
            <p className="m-0 mt-1 text-[15px] text-ink-2">원국·오행·십신·대운을 근거로 돌려 말하지 않고, 조심할 점과 현실적인 해결책 1개까지.</p>
          </div>
          <div className="rounded-2xl border border-cheong/30 bg-cheong-soft p-4">
            <p className="m-0 tag bg-cheong text-white">모드 B</p>
            <p className="h-serif m-0 mt-2 text-[19px] font-black">무조건 내 편 응원 사주</p>
            <p className="m-0 mt-1 text-[15px] text-ink-2">같은 사주를 강점으로 읽고, 지금 할 수 있는 작은 행동과 응원 한 줄까지.</p>
          </div>
        </div>
        <h3 className="h-serif m-0 mt-6 text-[20px] font-black">60일주 도감</h3>
        <ul className="m-0 mt-3 grid list-none grid-cols-4 gap-2 p-0 sm:grid-cols-6 lg:grid-cols-10">
          {SIXTY.map((code) => {
            const s = code[0] as Stem, b = code[1] as Branch;
            return (
              <li key={code}>
                <a href={href(iljuPath(code))}
                  className="flex min-h-[64px] w-full flex-col items-center justify-center rounded-2xl border border-line bg-card no-underline transition hover:border-ink-2"
                  aria-label={`${code}일주 (${BRANCH_ANIMAL[b]}) 풀이 보기`}>
                  <span className="h-serif text-[18px] leading-none font-black" style={{ color: `var(--${ELEMENT_VAR[STEM_ELEMENT[s]]})` }}>
                    {STEM_HANJA[s]}{BRANCH_HANJA[b]}
                  </span>
                  <span className="mt-1 text-[13px] font-semibold text-ink-2">{code}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
