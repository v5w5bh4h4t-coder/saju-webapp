/**
 * 정적 페이지 생성 엔트리 (SSR 빌드 전용). scripts/prerender.mjs가 불러 HTML 파일로 쓴다.
 */
import { TTI_2027 } from '../content/tti2027';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { MODE_NAME, NEW_YEAR, SITE_NAME, absUrl } from '../config';
import { COLUMNS, columnPath } from '../content/columns';
import { BRANCHES, BRANCH_ANIMAL, SIXTY, STEM_ELEMENT, type Branch, type Stem } from '../lib/constants';
import { iljuBaseScore } from '../lib/score';
import type { OgCardData } from '../lib/scorecard';
import { shareCore } from '../lib/share';
import { loadSajuData, sajuData } from '../lib/match';
import { iljuPath, iljuSlug, sharePath, ttiPath } from '../lib/slugs';
import {
  AboutPage, NotFoundPage, ColumnPage, ColumnsIndexPage, ContactPage, IljuIndexPage, IljuPage, NEW_YEAR_FAQ, NewYearPage,
  PrivacyPage, TermsPage, TtiIndexPage, TtiPage, birthYearsOf,
} from './pages';
import { DreamPage, GUNGHAP_FAQ, GunghapPage, TAROT_FAQ, TarotPage, SAMJAE_FAQ, SamjaePage, TOJEONG_FAQ, TojeongPage, ZodiacIndexPage, ZodiacPage } from './feature-pages';
import { DREAM_SYMBOLS } from '../lib/dream';
import { SIGNS, zodiacPath } from '../lib/zodiac';

export interface StaticPage {
  path: string; // 'ilju/gap-ja/' 형태 (앞 슬래시 없음)
  title: string;
  description: string;
  body: string;
  jsonLd: object[];
  /** 클라이언트 스크립트가 필요한 페이지 */
  entry?: 'newyear' | 'gunghap' | 'dream' | 'tarot' | 'tojeong' | 'samjae';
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

/** 메타 설명은 155자 안에서 문장 끝(. ! ?)으로 자른다. 문장 끝이 없으면 단어 경계에서 자르고 … */
export function clipDesc(text: string, max = 155): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '), cut.endsWith('.') ? cut.length - 1 : -1);
  if (end >= 60) return cut.slice(0, end + 1);
  const sp = cut.lastIndexOf(' ');
  return `${cut.slice(0, sp > 60 ? sp : max - 1)}…`;
}

function page(path: string, title: string, description: string, el: ReactElement, extra: Partial<StaticPage> = {}): StaticPage {
  return { path, title, description, body: renderToStaticMarkup(el), jsonLd: [], priority: 0.6, ...extra };
}

export async function renderAll(): Promise<StaticPage[]> {
  await loadSajuData();
  const data = sajuData();
  const pages: StaticPage[] = [];

  pages.push(page(`${NEW_YEAR}/`, `${NEW_YEAR} 신년운세 무료 — 정미년(붉은 양의 해) 내 사주 풀이 | ${SITE_NAME}`,
    `${NEW_YEAR}년 정미년(丁未年, 붉은 양의 해) 신년운세를 무료로 봐요. 생년월일만 넣으면 정미년이 내 일간에게 어떤 십신인지, 일지와의 합·충, 오행 변화와 대운까지 계산해 드려요. 가입 없음.`,
    <NewYearPage />, { entry: 'newyear', priority: 1, jsonLd: [faqLd(NEW_YEAR_FAQ), crumbLd([[`${NEW_YEAR}/`, `${NEW_YEAR} 신년운세`]])] }));

  pages.push(page('ilju/', `60일주 풀이 — 일주별 성격·재물·연애·직업 | ${SITE_NAME}`,
    `갑자일주부터 계해일주까지 60일주의 성격·재물·연애·직업 풀이를 ${MODE_NAME.A}와 ${MODE_NAME.B} 두 가지로 무료로 볼 수 있어요.`,
    <IljuIndexPage />, { priority: 0.8, jsonLd: [crumbLd([['ilju/', '60일주']])] }));
  for (const code of SIXTY) {
    const e = data.ilju[code];
    pages.push(page(iljuPath(code), `${code}일주 성격·재물·연애·직업 풀이 (${e.dayMaster}) | ${SITE_NAME}`,
      clipDesc(`${code}일주(${e.dayMaster}, 일지 ${code[1]}${e.branchElement}) — ${e.modeA.title} ${e.modeA.personality}`),
      <IljuPage code={code} />, { priority: 0.7, jsonLd: [crumbLd([['ilju/', '60일주'], [iljuPath(code), `${code}일주`]])] }));
  }

  pages.push(page('tti/', `띠별 운세 ${NEW_YEAR} — 12띠와 정미년(양띠 해) | ${SITE_NAME}`,
    `${NEW_YEAR} 정미년 12띠별 합·충·형 관계와 출생 연도, 같은 지지를 가진 일주 풀이를 정리했어요.`,
    <TtiIndexPage />, { priority: 0.9, jsonLd: [crumbLd([['tti/', '띠별 운세']])] }));
  for (const b of BRANCHES as Branch[]) {
    const a = BRANCH_ANIMAL[b];
    const yrs = birthYearsOf(b).slice(0, 6).reverse().map((y) => String(y).slice(2)).join('·');
    pages.push(page(ttiPath(b), `${a}띠 ${NEW_YEAR}년 운세 — 총운·재물·연애·건강 (정미년) | ${SITE_NAME}`,
      clipDesc(`${a}띠(${yrs}년생 등) ${NEW_YEAR}년 운세 — 총운·재물운·연애운·건강운. ${TTI_2027[b].total}`),
      <TtiPage branch={b} />, { priority: 0.8, jsonLd: [crumbLd([['tti/', '띠별 운세'], [ttiPath(b), `${a}띠`]])] }));
  }

  pages.push(page('columns/', `사주 칼럼 — 사주 기초부터 돈·연애·꿈해몽·궁합까지 | ${SITE_NAME}`,
    '천간·지지·오행, 일주, 십신, 대운·세운 같은 사주 기초 5편과 일주로 보는 돈·연애, 꿈해몽 베스트 10, 2027년 삼재, 궁합 좋은 일주까지 사주 칼럼 10편.',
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

  pages.push(page('gunghap/', `궁합 무료로 보기 — 생년월일 일주 궁합·띠별 궁합 점수 | ${SITE_NAME}`,
    '두 사람 생년월일만 넣으면 일주로 궁합 점수(60~99점)와 한 줄 풀이를 무료로. 일간 상생·상극, 천간합, 일지 합·충, 오행 보완으로 계산해요. 띠만 골라 보는 12띠 궁합도 있어요. 가입 없음.',
    <GunghapPage />, { entry: 'gunghap', priority: 0.9, jsonLd: [faqLd(GUNGHAP_FAQ), crumbLd([['gunghap/', '궁합']])] }));

  pages.push(page('zodiac/', `별자리 운세 — 12별자리 성격·궁합·행운 색 | ${SITE_NAME}`,
    '양자리부터 물고기자리까지 12별자리의 성격, 잘 맞는 별자리, 행운의 색·숫자·요일을 정리했어요. 사주 일주와 이어서 볼 수 있어요.',
    <ZodiacIndexPage />, { priority: 0.8, jsonLd: [crumbLd([['zodiac/', '별자리 운세']])] }));
  for (const z of SIGNS) {
    pages.push(page(zodiacPath(z), `${z.name} 운세 · 성격 · 궁합 (${z.dates}) | ${SITE_NAME}`,
      clipDesc(`${z.name}(${z.dates}, ${z.element}) 성격과 궁합, 행운의 색 ${z.lucky.color}·숫자 ${z.lucky.number}. ${z.modeA.line}`),
      <ZodiacPage sign={z} />, { priority: 0.7, jsonLd: [crumbLd([['zodiac/', '별자리 운세'], [zodiacPath(z), z.name]])] }));
  }

  pages.push(page('dream/', `꿈해몽 사전 — 뱀꿈·돼지꿈·이빨 빠지는 꿈 풀이 | ${SITE_NAME}`,
    `동물·자연·돈·사람·몸·장소·행동·음식 상징어 ${DREAM_SYMBOLS.length}개로 찾는 꿈해몽 사전. 전통 풀이와 직설·응원 한 줄 풀이를 무료로.`,
    <DreamPage />, { entry: 'dream', priority: 0.8, jsonLd: [crumbLd([['dream/', '꿈해몽']])] }));

  pages.push(page('tarot/', `오늘의 타로 — 무료 타로 카드 한 장 뽑기 | ${SITE_NAME}`,
    '메이저 아르카나 22장 중 끌리는 카드 한 장을 고르면 정방향·역방향과 함께 키워드, 해석, 오늘의 조언을 무료로 보여 줘요. 가입 없음.',
    <TarotPage />, { entry: 'tarot', priority: 0.8, jsonLd: [faqLd(TAROT_FAQ), crumbLd([['tarot/', '오늘의 타로']])] }));

  pages.push(page('tojeong/', `${NEW_YEAR} 토정비결 무료 — 생년월일로 보는 올해 괘와 달마다 운세 | ${SITE_NAME}`,
    `생년월일만 넣으면 ${NEW_YEAR}년 토정비결 괘(상괘·중괘·하괘)와 괘 풀이, 달마다 한 줄 운세를 무료로 보여 줘요. 직설 말투와 응원 말투 중에 골라 읽을 수 있어요. 가입 없음.`,
    <TojeongPage />, { entry: 'tojeong', priority: 0.9, jsonLd: [faqLd(TOJEONG_FAQ), crumbLd([['tojeong/', '토정비결']])] }));

  pages.push(page('samjae/', `${NEW_YEAR} 삼재 확인 — 생년월일로 보는 들삼재·눌삼재·날삼재 | ${SITE_NAME}`,
    `생년월일을 넣으면 입춘 기준 띠로 ${NEW_YEAR}년이 삼재인지, 들삼재·눌삼재·날삼재 중 어디인지와 풀이, 대비법, 다음 삼재 시기를 무료로 알려 줘요. 가입 없음.`,
    <SamjaePage />, { entry: 'samjae', priority: 0.8, jsonLd: [faqLd(SAMJAE_FAQ), crumbLd([['samjae/', '삼재 확인']])] }));

  pages.push(page('about/', `사이트 소개 | ${SITE_NAME}`, `${SITE_NAME}는 가입 없이 생년월일만으로 보는 무료 사주 사이트예요. 같은 사주를 ${MODE_NAME.A}와 ${MODE_NAME.B}로 풀어 주는 이유, 계산 방식, 운영 원칙과 면책 안내.`, <AboutPage />, { priority: 0.3 }));
  pages.push(page('privacy/', `개인정보처리방침 | ${SITE_NAME}`, '생년월일은 브라우저 안에서만 계산하고 서버로 보내거나 저장하지 않아요. 광고(Google AdSense)와 방문 통계(Google Analytics) 쿠키 사용 안내.', <PrivacyPage />, { priority: 0.3 }));
  pages.push(page('terms/', `이용약관 | ${SITE_NAME}`, `${SITE_NAME} 무료 사주 서비스 이용약관. 생년월일은 브라우저 안에서만 계산하고 서버에 저장하지 않으며, 풀이는 참고용 콘텐츠예요.`, <TermsPage />, { priority: 0.3 }));
  pages.push(page('contact/', `문의 | ${SITE_NAME}`, `${SITE_NAME} 이용 문의, 오류 제보, 제휴 문의 안내. 사주 풀이 개별 상담은 하지 않으며, 문의할 때 생년월일 같은 개인정보는 적지 않아도 돼요.`, <ContactPage />, { priority: 0.3 }));
  return pages;
}


/** 루트 404.html — 사이트맵에 넣지 않고 noindex */
export function notFoundPage(): StaticPage {
  return page('404.html', `찾으시는 페이지가 없어요 | ${SITE_NAME}`, '주소가 바뀌었거나 잘못 입력된 페이지예요. 홈, 오늘의 운세, 신년운세로 이동할 수 있어요.', <NotFoundPage />, { priority: 0 });
}

/* ---------- 공유 링크 페이지 (s/{일주}/) — 일주별 미리보기(OG) 이미지 ---------- */

export { drawOgCard, OG_W, OG_H } from '../lib/scorecard';

export interface SharePage {
  path: string;
  ogPath: string;
  title: string;
  description: string;
  /** 열리면 넘어갈 사주 결과 주소 (사이트 안 경로) */
  target: string;
  card: OgCardData;
}

/** 일주 60개 × 모드 2개. 링크에는 일주와 모드만 담긴다 */
export async function sharePages(): Promise<SharePage[]> {
  await loadSajuData();
  const data = sajuData();
  const site = absUrl('').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const out: SharePage[] = [];
  for (const code of SIXTY) {
    const stem = code[0] as Stem, branch = code[1] as Branch;
    const e = data.ilju[code];
    const total = iljuBaseScore(code).value;
    for (const mode of ['A', 'B'] as const) {
      const line = shareCore((mode === 'A' ? e.modeA : e.modeB).shareLine);
      out.push({
        path: sharePath(code, mode),
        ogPath: `og/ilju/${iljuSlug(code)}-${mode === 'A' ? 'direct' : 'cheer'}.png`,
        title: `${code}일주 종합 ${total}점 — ${MODE_NAME[mode]} | ${SITE_NAME}`,
        description: clipDesc(`“${line}” ${code}일주(${e.dayMaster}) 풀이를 무료로 봐요. 생년월일만 넣으면 내 사주 점수도 바로 나와요.`),
        target: `saju/?ilju=${encodeURIComponent(code)}&mode=${mode}`,
        card: {
          mode, modeName: MODE_NAME[mode], ilju: code,
          sub: `일간 ${stem}${STEM_ELEMENT[stem]} · ${BRANCH_ANIMAL[branch]}의 자리`, line, total, site,
        },
      });
    }
  }
  return out;
}
