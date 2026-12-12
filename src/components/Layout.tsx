import { NEW_YEAR, SITE_NAME, href } from '../config';
import { COLUMNS, columnPath } from '../content/columns';
import { DISCLAIMER } from './disclaimer';
import { SectionHead } from './ui';

const NAV: [string, string][] = [
  [`${NEW_YEAR}/`, `${NEW_YEAR} 신년운세`],
  ['#sec-input', '내 사주 보기'],
  ['tti/', '띠별 운세'],
  ['ilju/', '60일주'],
  ['columns/', '사주 칼럼'],
];

/** current: 현재 섹션 경로 (aria-current 표시용) */
export function Header({ current }: { current?: string }) {
  const link = (p: string) => (p.startsWith('#') ? href('') + p : href(p));
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-[60px] max-w-[1040px] items-center gap-3 px-4 sm:px-6">
        <a href={href('')} className="flex items-center gap-2 text-ink no-underline" aria-label={`${SITE_NAME} 홈`}>
          <span className="seal h-9 w-9 text-[20px]">命</span>
          <span className="h-serif text-[18px] font-black tracking-tight">팩폭사주<span className="text-muted"> · </span>내편사주</span>
        </a>
        <nav className="ml-auto hidden gap-1 md:flex" aria-label="주요 메뉴">
          {NAV.map(([p, l]) => (
            <a key={p} href={link(p)} aria-current={current === p ? 'page' : undefined}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-[15px] font-semibold text-ink-2 no-underline hover:bg-paper-2 aria-[current=page]:text-ju">
              {l}
            </a>
          ))}
        </nav>
        <a href={link('#sec-input')} className="ml-auto flex min-h-[44px] items-center rounded-xl bg-ju px-4 text-[15px] font-bold text-white no-underline md:hidden">
          사주 보기
        </a>
      </div>
      <nav className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2.5 md:hidden" aria-label="주요 메뉴 (모바일)">
        {NAV.filter(([p]) => p !== '#sec-input').map(([p, l]) => (
          <a key={p} href={link(p)} aria-current={current === p ? 'true' : undefined} className="chip min-h-[38px] px-3.5 text-[14px] no-underline">{l}</a>
        ))}
      </nav>
    </header>
  );
}

export function Columns() {
  return (
    <section id="sec-columns" aria-labelledby="col-title" className="py-4">
      <SectionHead kicker="사주 기초 읽을거리" title="알고 보면 더 재밌는 사주" id="col-title" />
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
        {COLUMNS.map((c, i) => (
          <a key={c.slug} href={href(columnPath(c.slug))} className="card block w-[78%] shrink-0 snap-start text-ink no-underline transition hover:-translate-y-0.5 sm:w-auto">
            <p className="kicker m-0">칼럼 {i + 1}</p>
            <h3 className="h-serif m-0 mt-1 text-[19px] leading-snug font-black">{c.title}</h3>
            <p className="m-0 mt-2 line-clamp-2 text-[15px] text-ink-2">{c.desc}</p>
            <p className="m-0 mt-3 text-[14px] font-bold text-ju">읽어 보기 →</p>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mt-8 border-t border-line bg-paper-2/60 pb-[calc(24px+env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[1040px] px-4 py-8 text-[14px] text-muted sm:px-6">
        <p className="m-0 font-semibold text-ink-2">{DISCLAIMER}</p>
        <p className="m-0 mt-2">생년월일은 브라우저 안에서만 계산하며 서버로 전송하거나 저장하지 않습니다. 회원가입·로그인이 없습니다.</p>
        <p className="m-0 mt-2">만세력 계산: manseryeok (한국천문연구원 KASI 정본 데이터 기반, MIT License)</p>
        <nav className="mt-4 flex flex-wrap gap-x-5 gap-y-2" aria-label="푸터 메뉴">
          {[['about/', '사이트 소개'], ['privacy/', '개인정보처리방침'], ['contact/', '문의'], ['columns/', '사주 칼럼'], [`${NEW_YEAR}/`, `${NEW_YEAR} 신년운세`]].map(([p, l]) => (
            <a key={p} href={href(p)} className="font-semibold text-ink-2 underline-offset-4 hover:underline">{l}</a>
          ))}
        </nav>
        <p className="m-0 mt-4">© {NEW_YEAR - 1} {SITE_NAME}</p>
      </div>
    </footer>
  );
}
