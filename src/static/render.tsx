/**
 * 정적 페이지 생성 엔트리 (SSR 빌드 전용). scripts/prerender.mjs가 불러 HTML 파일로 쓴다.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { NEW_YEAR, SITE_NAME, absUrl } from '../config';
import { COLUMNS, columnPath } from '../content/columns';
import { BRANCHES, BRANCH_ANIMAL, BRANCH_HANJA, SIXTY, type Branch } from '../lib/constants';
import { loadSajuData, sajuData } from '../lib/match';
import { iljuPath, ttiPath } from '../lib/slugs';
import {
  AboutPage, ColumnPage, ColumnsIndexPage, ContactPage, IljuIndexPage, IljuPage, NEW_YEAR_FAQ, NewYearPage,
  PrivacyPage, TtiIndexPage, TtiPage, birthYearsOf,
} from './pages';

export interface StaticPage {
  path: string; // 'ilju/gap-ja/' 형태 (앞 슬래시 없음)
  title: string;
  description: string;
  body: string;
  jsonLd: object[];
  /** 클라이언트 스크립트가 필요한 페이지 */
  entry?: 'newyear';
  priority: number;
}

const faqLd = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
const crumbLd = (items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [['', '홈'] as [string, string], ...items].map(([p, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absUrl(p) })),
});

function page(path: string, title: string, description: string, el: ReactElement, extra: Partial<StaticPage> = {}): StaticPage {
  return { path, title, description, body: renderToStaticMarkup(el), jsonLd: [], priority: 0.6, ...extra };
}

export async function renderAll(): Promise<StaticPage[]> {
  await loadSajuData();
  const data = sajuData();
  const pages: StaticPage[] = [];

  pages.push(page(`${NEW_YEAR}/`, `${NEW_YEAR} 신년운세 무료 — 정미년 내 사주로 보는 한 해 | ${SITE_NAME}`,
    `${NEW_YEAR}년 정미(丁未)년 신년운세를 무료로. 생년월일만 넣으면 정미년이 내 일간에게 어떤 십신인지, 일지와의 합·충, 오행 변화, 대운까지 계산합니다. 가입 없음.`,
    <NewYearPage />, { entry: 'newyear', priority: 1, jsonLd: [faqLd(NEW_YEAR_FAQ), crumbLd([[`${NEW_YEAR}/`, `${NEW_YEAR} 신년운세`]])] }));

  pages.push(page('ilju/', `60일주 풀이 — 일주별 성격·재물·연애·직업 | ${SITE_NAME}`,
    '갑자일주부터 계해일주까지 60일주의 성격·재물·연애·직업 풀이를 정통 팩폭 모드와 응원 모드로 무료 제공합니다.',
    <IljuIndexPage />, { priority: 0.8, jsonLd: [crumbLd([['ilju/', '60일주']])] }));
  for (const code of SIXTY) {
    const e = data.ilju[code];
    pages.push(page(iljuPath(code), `${code}일주 성격·재물·연애·직업 풀이 (${e.dayMaster}) | ${SITE_NAME}`,
      `${code}일주(${e.dayMaster}, 일지 ${code[1]}${e.branchElement}) — ${e.modeA.title} ${e.modeA.personality}`.slice(0, 155),
      <IljuPage code={code} />, { priority: 0.7, jsonLd: [crumbLd([['ilju/', '60일주'], [iljuPath(code), `${code}일주`]])] }));
  }

  pages.push(page('tti/', `띠별 운세 ${NEW_YEAR} — 12띠와 정미년(양띠 해) | ${SITE_NAME}`,
    `${NEW_YEAR} 정미년 12띠별 합·충·형 관계와 출생 연도, 같은 지지를 가진 일주 풀이를 정리했습니다.`,
    <TtiIndexPage />, { priority: 0.9, jsonLd: [crumbLd([['tti/', '띠별 운세']])] }));
  for (const b of BRANCHES as Branch[]) {
    const a = BRANCH_ANIMAL[b];
    const yrs = birthYearsOf(b).slice(0, 6).reverse().map((y) => String(y).slice(2)).join('·');
    pages.push(page(ttiPath(b), `${a}띠 ${NEW_YEAR} 운세 — 정미년과 ${a}띠(${b}${BRANCH_HANJA[b]}) | ${SITE_NAME}`,
      `${a}띠(${yrs}년생 등) ${NEW_YEAR} 정미년 운세 기초: 미(未)와의 합·충·형 관계, 출생 연도, ${b}를 일지로 가진 일주 5가지 풀이.`,
      <TtiPage branch={b} />, { priority: 0.8, jsonLd: [crumbLd([['tti/', '띠별 운세'], [ttiPath(b), `${a}띠`]])] }));
  }

  pages.push(page('columns/', `사주 칼럼 — 사주 기초 5편 | ${SITE_NAME}`,
    '천간·지지·오행, 일주, 십신, 대운·세운, 사주와 현실까지 처음 읽는 사주 기초 칼럼 5편.',
    <ColumnsIndexPage />, { priority: 0.6, jsonLd: [crumbLd([['columns/', '사주 칼럼']])] }));
  for (const col of COLUMNS) {
    pages.push(page(columnPath(col.slug), `${col.title} | ${SITE_NAME}`, col.desc, <ColumnPage col={col} />, {
      priority: 0.6,
      jsonLd: [
        faqLd(col.faq),
        { '@context': 'https://schema.org', '@type': 'Article', headline: col.title, description: col.desc, inLanguage: 'ko', keywords: col.keywords.join(', '), mainEntityOfPage: absUrl(columnPath(col.slug)) },
        crumbLd([['columns/', '사주 칼럼'], [columnPath(col.slug), col.title]]),
      ],
    }));
  }

  pages.push(page('about/', `사이트 소개 | ${SITE_NAME}`, `${SITE_NAME} — 가입 없는 무료 사주. 운영 목적과 원칙, 면책 안내.`, <AboutPage />, { priority: 0.3 }));
  pages.push(page('privacy/', `개인정보처리방침 | ${SITE_NAME}`, '생년월일은 브라우저에서만 계산하며 저장·전송하지 않습니다. 광고 쿠키(Google AdSense) 안내.', <PrivacyPage />, { priority: 0.3 }));
  pages.push(page('contact/', `문의 | ${SITE_NAME}`, `${SITE_NAME} 문의 안내.`, <ContactPage />, { priority: 0.3 }));
  return pages;
}

