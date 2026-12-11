import { DISCLAIMER } from './Result';
import { SectionHead } from './ui';

export function Header({ go }: { go: (id: string) => void }) {
  const nav: [string, string][] = [['sec-today', '오늘의 운세'], ['sec-input', '사주 보기'], ['sec-free', '무료 풀이'], ['sec-columns', '칼럼']];
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/92 backdrop-blur">
      <div className="mx-auto flex h-[60px] max-w-[1040px] items-center gap-3 px-4 sm:px-6">
        <a href="./" className="flex items-center gap-2 text-ink no-underline" aria-label="팩폭사주 · 내편사주 홈">
          <span className="seal h-9 w-9 text-[20px]">命</span>
          <span className="h-serif text-[18px] font-black tracking-tight">팩폭사주<span className="text-muted"> · </span>내편사주</span>
        </a>
        <nav className="ml-auto hidden gap-1 md:flex" aria-label="주요 메뉴">
          {nav.map(([id, l]) => (
            <button key={id} type="button" onClick={() => go(id)} className="min-h-[44px] rounded-xl px-3 text-[15px] font-semibold text-ink-2 hover:bg-paper-2">{l}</button>
          ))}
        </nav>
        <button type="button" onClick={() => go('sec-input')} className="ml-auto min-h-[44px] rounded-xl bg-ju px-4 text-[15px] font-bold text-white md:hidden">
          사주 보기
        </button>
      </div>
    </header>
  );
}

/** 사주 기초 칼럼 5개 — 본문은 2단계에서 정적 페이지로 공개 */
const COLUMNS = [
  { title: '천간·지지·오행, 60갑자 읽는 법', desc: '사주팔자의 네 기둥, 10천간과 12지지, 오행의 상생·상극까지 사주의 첫걸음.' },
  { title: '일주만으로 보는 성격·궁합 기초', desc: '왜 일주가 성격의 중심인지, 60일주 조합을 읽는 요령과 일주로 보는 궁합의 기본.' },
  { title: '십신 10가지 완전 정리', desc: '비견·겁재부터 편인·정인까지, 일간을 기준으로 한 10가지 관계를 생활과 연결해 정리.' },
  { title: '대운·세운 읽는 법', desc: '10년 흐름 대운과 올해의 흐름 세운, 순행·역행과 일간과의 관계 5가지.' },
  { title: '사주와 현실 — 오해와 진실', desc: '재물·직업·연애에 사주를 활용하는 법과 흔한 오해 5가지, 현실 체크리스트.' },
];

export function Columns() {
  return (
    <section id="sec-columns" aria-labelledby="col-title" className="py-4">
      <SectionHead kicker="사주 기초 읽을거리" title="알고 보면 더 재밌는 사주" id="col-title" />
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
        {COLUMNS.map((c, i) => (
          <article key={c.title} className="card w-[78%] shrink-0 snap-start sm:w-auto">
            <p className="kicker m-0">칼럼 {i + 1}</p>
            <h3 className="h-serif m-0 mt-1 text-[19px] leading-snug font-black">{c.title}</h3>
            <p className="m-0 mt-2 text-[15px] text-ink-2">{c.desc}</p>
            <p className="m-0 mt-3 text-[14px] font-bold text-muted">곧 공개돼요</p>
          </article>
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
        <nav className="mt-4 flex flex-wrap gap-x-4 gap-y-1" aria-label="푸터 메뉴">
          <span>개인정보처리방침 (준비 중)</span><span>사이트 소개 (준비 중)</span><span>문의 (준비 중)</span>
        </nav>
        <p className="m-0 mt-4">© {new Date().getFullYear()} 팩폭사주 · 내편사주</p>
      </div>
    </footer>
  );
}
