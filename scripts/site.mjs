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
/** 서브 경로 배포의 기준 경로 — 주소의 경로 부분에서 자동으로 구한다 (도메인 루트면 /, 서브 경로면 /repo/) */
export const BASE_PATH = new URL(SITE_URL).pathname.replace(/\/?$/, '/');
export const GA_MEASUREMENT_ID = String(raw.GA_MEASUREMENT_ID || '').trim();
export const ADSENSE_CLIENT = String(raw.ADSENSE_CLIENT || '').trim();
/** 광고 슬롯 마스터 스위치 — true여야 AD_SLOTS의 자리에 광고가 나온다 */
export const ADS_ENABLED = raw.ADS_ENABLED === true;
/** 수동 광고 자리 5개 — src/config.ts의 AdSlotName과 같은 순서 */
export const AD_SLOT_NAMES = ['homeTop', 'resultMiddle', 'resultBottom', 'columnMiddle', 'bottom'];
for (const k of Object.keys(raw.AD_SLOTS ?? {})) {
  if (!AD_SLOT_NAMES.includes(k)) throw new Error(`site.config.json AD_SLOTS에 모르는 자리 이름이 있어요: ${k} (쓸 수 있는 이름: ${AD_SLOT_NAMES.join(', ')})`);
}
/** 광고 단위 ID (숫자). 비어 있는 자리는 꺼진다 */
export const AD_SLOTS = Object.fromEntries(AD_SLOT_NAMES.map((k) => {
  const v = String(raw.AD_SLOTS?.[k] ?? '').trim();
  if (v && !/^\d{6,}$/.test(v)) throw new Error(`site.config.json AD_SLOTS.${k} 는 AdSense 광고 단위의 숫자 ID여야 해요: ${v}`);
  return [k, v];
}));

/** 메타 태그를 통째로 붙여 넣어도 content 값만 쓴다 */
export const parseVerification = (v) => {
  const s = String(v ?? '').trim();
  const m = s.match(/content\s*=\s*["']([^"']*)["']/i);
  const out = (m ? m[1] : s).trim();
  if (out && !/^[\w.\-+=/]+$/.test(out)) throw new Error(`site.config.json 소유확인 값 형식이 이상해요: ${out}`);
  return out;
};
/** 검색 등록 소유확인 (구글 서치콘솔·네이버 서치어드바이저). 비어 있으면 메타 태그를 넣지 않는다 */
export const GOOGLE_SITE_VERIFICATION = parseVerification(raw.GOOGLE_SITE_VERIFICATION);
export const NAVER_SITE_VERIFICATION = parseVerification(raw.NAVER_SITE_VERIFICATION);

/** 소유확인 메타 태그 — 값이 빈 쪽은 출력하지 않는다 */
export function verificationMeta({ google = '', naver = '' } = {}) {
  const tags = [];
  if (google) tags.push(`<meta name="google-site-verification" content="${google}">`);
  if (naver) tags.push(`<meta name="naver-site-verification" content="${naver}">`);
  return tags;
}

/** 문의 이메일 — 비어 있으면 문의 페이지는 GitHub 이슈 링크로 안내 */
export const CONTACT_EMAIL = String(raw.CONTACT_EMAIL ?? '').trim();
if (CONTACT_EMAIL && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(CONTACT_EMAIL)) throw new Error(`site.config.json CONTACT_EMAIL 형식이 이상해요: ${CONTACT_EMAIL}`);
/** github.io가 아닌 자체 도메인이면 GitHub Pages용 CNAME 내용 */
export const CUSTOM_DOMAIN = /\.github\.io$/i.test(new URL(SITE_URL).hostname) ? '' : new URL(SITE_URL).hostname;

const ID_RE = /^G-[A-Z0-9]+$/i;

/** <head>에 넣을 태그: (값이 있을 때만) 검색 소유확인 메타, AdSense, GA4 */
export function headTags() {
  const tags = verificationMeta({ google: GOOGLE_SITE_VERIFICATION, naver: NAVER_SITE_VERIFICATION });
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
