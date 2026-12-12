/**
 * site.config.json을 읽어 빌드 도구(vite.config.ts, prerender.mjs)가 함께 쓰는 값을 만든다.
 * 앱 코드는 src/config.ts가 같은 JSON을 읽는다 — 주소·ID를 고치는 곳은 site.config.json 하나뿐.
 *
 * 환경변수 SITE_URL을 주면 그 값이 우선한다(미리보기 배포 등 임시 용도).
 */
import { readFileSync } from 'node:fs';

const raw = JSON.parse(readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));

/** 끝에 /를 붙인 정식 주소 */
export const SITE_URL = (process.env.SITE_URL || raw.SITE_URL).replace(/\/?$/, '/');
/** 서브 경로 배포의 기준 경로 — 주소의 경로 부분에서 자동으로 구한다 (예: /saju-webapp/, 도메인이면 /) */
export const BASE_PATH = new URL(SITE_URL).pathname.replace(/\/?$/, '/');
export const GA_MEASUREMENT_ID = String(raw.GA_MEASUREMENT_ID || '').trim();
export const ADSENSE_CLIENT = String(raw.ADSENSE_CLIENT || '').trim();
/** 광고 슬롯 마스터 스위치 — true여야 AD_SLOTS의 자리에 광고가 나온다 */
export const ADS_ENABLED = raw.ADS_ENABLED === true;
/** 광고 단위 ID (숫자). 비어 있는 자리는 꺼진다 */
export const AD_SLOTS = Object.fromEntries(['top', 'middle', 'bottom'].map((k) => {
  const v = String(raw.AD_SLOTS?.[k] ?? '').trim();
  if (v && !/^\d{6,}$/.test(v)) throw new Error(`site.config.json AD_SLOTS.${k} 는 AdSense 광고 단위의 숫자 ID여야 해요: ${v}`);
  return [k, v];
}));
/** github.io가 아닌 자체 도메인이면 GitHub Pages용 CNAME 내용 */
export const CUSTOM_DOMAIN = /\.github\.io$/i.test(new URL(SITE_URL).hostname) ? '' : new URL(SITE_URL).hostname;

const ID_RE = /^G-[A-Z0-9]+$/i;

/** <head>에 넣을 외부 태그: AdSense, (ID가 있을 때만) GA4 */
export function headTags() {
  const tags = [];
  if (ADSENSE_CLIENT) {
    tags.push(`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`);
  }
  if (GA_MEASUREMENT_ID) {
    if (!ID_RE.test(GA_MEASUREMENT_ID)) throw new Error(`site.config.json GA_MEASUREMENT_ID 형식이 이상해요: ${GA_MEASUREMENT_ID} (예: G-XXXXXXXXXX)`);
    tags.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}"></script>`,
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');</script>`,
    );
  }
  return tags.join('\n');
}
