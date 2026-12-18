import type { ReactNode } from 'react';
import { CONTACT_EMAIL, NEW_YEAR, SITE_NAME, href } from '../config';
import { COLUMNS, columnPath } from '../content/columns';
import { DISCLAIMER } from './disclaimer';
import { SectionHead } from './ui';

export type TabKey = 'home' | 'saju' | 'gunghap' | 'tarot' | 'zodiac' | 'dream';

/** 메인 탭 — 모바일 하단 탭바 / 데스크톱 헤더 메뉴. home·saju는 같은 앱 안에서 페이지를 바꾼다(data-spa). */
export const TABS: { key: TabKey; path: string; label: string; spa?: boolean }[] = [
  { key: 'home', path: '', label: '홈', spa: true },
  { key: 'saju', path: 'saju/', label: '사주', spa: true },
  { key: 'gunghap', path: 'gunghap/', label: '궁합' },
  { key: 'tarot', path: 'tarot/', label: '타로' },
  { key: 'zodiac', path: 'zodiac/', label: '별자리' },
  { key: 'dream', path: 'dream/', label: '꿈해몽' },
];

/** 기존 콘텐츠 페이지 — '전체 메뉴'에서 접근 */
export const MORE_LINKS: [string, string][] = [
  [`${NEW_YEAR}/`, `${NEW_YEAR} 신년운세`],
  ['tojeong/', `${NEW_YEAR} 토정비결`],
  ['samjae/', '삼재 확인'],
  ['tti/', '띠별 운세'],
  ['ilju/', '60일주 풀이'],
  ['columns/', '사주 칼럼'],
];

/** 양면을 뜻하는 반반 동그라미 로고 */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <circle cx="16" cy="16" r="14" fill="var(--color-cheong)" />
      <path d="M16 2a14 14 0 0 0 0 28z" fill="var(--color-ju)" />
    </svg>
  );
}

function TabIcon({ k, active }: { k: TabKey; active: boolean }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: active ? 2.2 : 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
      {k === 'home' && <path {...p} d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z" />}
      {k === 'saju' && <><circle {...p} cx="12" cy="12" r="8" /><path {...p} d="M12 4a4 4 0 0 1 0 8 4 4 0 0 0 0 8" /></>}
      {k === 'gunghap' && <path {...p} d="M12 19.5s-7-4.3-7-9.3A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.2c0 5-7 9.3-7 9.3z" />}
      {k === 'tarot' && <><rect {...p} x="4.5" y="5.5" width="9" height="13.5" rx="1.8" transform="rotate(-12 9 12.25)" /><rect {...p} fill="#fff" x="10" y="4.5" width="9" height="13.5" rx="1.8" transform="rotate(8 14.5 11.25)" /></>}
      {k === 'zodiac' && <path {...p} d="m12 4 2.3 4.9 5.2.6-3.9 3.6 1.1 5.2L12 15.7l-4.7 2.6 1.1-5.2-3.9-3.6 5.2-.6z" />}
      {k === 'dream' && <path {...p} d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />}
    </svg>
  );
}

/** current: 현재 탭 (aria-current 표시용) */
export function Header({ current }: { current?: TabKey }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex h-[60px] max-w-[1040px] items-center gap-2 px-4 sm:px-6">
        <a href={href('')} data-spa className="flex items-center gap-2 text-ink no-underline" aria-label={`${SITE_NAME} 홈`}>
          <Logo />
          <span className="text-[20px] font-extrabold tracking-[-0.04em]">{SITE_NAME}</span>
        </a>
        <nav className="ml-6 hidden gap-1 md:flex" aria-label="주요 메뉴">
          {TABS.map((t) => (
            <a key={t.key} href={href(t.path)} data-spa={t.spa ? '' : undefined} aria-current={current === t.key ? 'page' : undefined}
              className="flex min-h-[44px] items-center rounded-full px-4 text-[16px] font-semibold text-ink-2 no-underline hover:bg-paper-2 aria-[current=page]:font-bold aria-[current=page]:text-ink aria-[current=page]:bg-paper-2">
              {t.label}
            </a>
          ))}
        </nav>
        <details className="menu relative ml-auto">
          <summary className="flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[15px] font-semibold text-ink-2 hover:bg-paper-2" aria-label="전체 메뉴">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <span className="hidden sm:inline">전체 메뉴</span>
          </summary>
          <div className="absolute right-0 mt-2 w-[240px] rounded-2xl border border-line bg-white p-2 shadow-[0_12px_32px_-12px_rgba(25,31,40,.3)]">
            <p className="m-0 px-3 pt-1 pb-1 text-[12px] font-bold text-muted">메뉴</p>
            {TABS.map((t) => (
              <a key={t.key} href={href(t.path)} data-spa={t.spa ? '' : undefined} className="flex min-h-[44px] items-center rounded-xl px-3 text-[16px] font-semibold text-ink no-underline hover:bg-paper-2">{t.label}</a>
            ))}
            <p className="m-0 mt-1 border-t border-line px-3 pt-2 pb-1 text-[12px] font-bold text-muted">더 읽을거리</p>
            {MORE_LINKS.map(([p, l]) => (
              <a key={p} href={href(p)} className="flex min-h-[44px] items-center rounded-xl px-3 text-[16px] font-semibold text-ink no-underline hover:bg-paper-2">{l}</a>
            ))}
          </div>
        </details>
      </div>
    </header>
  );
}

/** 모바일 하단 탭바 (데스크톱에서는 숨김) */
export function TabBar({ current }: { current?: TabKey }) {
  return (
    <nav aria-label="하단 메뉴"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_-8px_rgba(25,31,40,.12)] md:hidden">
      <ul className="m-0 grid h-[var(--tabbar-h)] list-none grid-cols-6 p-0">
        {TABS.map((t) => {
          const on = current === t.key;
          return (
            <li key={t.key}>
              <a href={href(t.path)} data-spa={t.spa ? '' : undefined} aria-current={on ? 'page' : undefined}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[12px] font-semibold no-underline ${on ? 'text-ink' : 'text-muted'}`}>
                <TabIcon k={t.key} active={on} />
                {t.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** 홈에는 최근 칼럼 6편만, 나머지는 칼럼 목록에서 */
const HOME_COLUMNS = COLUMNS.slice(-6).reverse();

export function Columns() {
  return (
    <section id="sec-columns" aria-labelledby="col-title" className="py-6">
      <SectionHead kicker="읽을거리" title="알고 보면 더 재밌는 사주" id="col-title" />
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
        {HOME_COLUMNS.map((c) => (
          <a key={c.slug} href={href(columnPath(c.slug))} className="card block w-[78%] shrink-0 snap-start text-ink no-underline transition hover:-translate-y-0.5 sm:w-auto">
            <p className="m-0 text-[13px] font-bold text-muted">칼럼 {COLUMNS.indexOf(c) + 1}</p>
            <h3 className="m-0 mt-1 text-[19px] leading-snug font-bold">{c.title}</h3>
            <p className="m-0 mt-2 line-clamp-2 text-[15px] text-ink-2">{c.desc}</p>
          </a>
        ))}
      </div>
      <a href={href('columns/')} className="mt-3 inline-block text-[15px] font-bold text-ink no-underline hover:underline">칼럼 {COLUMNS.length}편 전체 보기 →</a>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mt-12 bg-paper-2">
      <div className="mx-auto max-w-[1040px] px-4 py-10 text-[14px] text-muted sm:px-6">
        <p className="m-0 flex items-center gap-2 text-[16px] font-extrabold text-ink"><Logo size={22} />{SITE_NAME}</p>
        <nav className="mt-4 flex flex-wrap gap-x-5 gap-y-2" aria-label="푸터 메뉴">
          {[...MORE_LINKS, ['about/', '사이트 소개'], ['privacy/', '개인정보처리방침'], ['terms/', '이용약관'], ['contact/', '문의']].map(([p, l]) => (
            <a key={p} href={href(p)} className="font-semibold text-ink-2 no-underline hover:underline">{l}</a>
          ))}
        </nav>
        <p className="m-0 mt-5">{DISCLAIMER}</p>
        <p className="m-0 mt-1">생년월일은 브라우저 안에서만 계산하고, 서버로 보내거나 저장하지 않아요. 회원가입도 없어요.</p>
        <p className="m-0 mt-1">만세력 계산: manseryeok (한국천문연구원 KASI 정본 데이터 기반, MIT License)</p>
        {CONTACT_EMAIL && (
          <p className="m-0 mt-4">문의 <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-ink-2 hover:underline">{CONTACT_EMAIL}</a></p>
        )}
        <p className={`m-0 ${CONTACT_EMAIL ? 'mt-1' : 'mt-4'}`}>© {NEW_YEAR - 1} {SITE_NAME}</p>
      </div>
    </footer>
  );
}

/** 섹션 사이 여백 래퍼 */
export function Page({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-[1040px] px-4 sm:px-6">{children}</main>;
}
