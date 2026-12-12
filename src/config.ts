/**
 * 사이트 설정.
 * 주소(SITE_URL)·GA 측정 ID·AdSense 게시자 ID는 저장소 맨 위 site.config.json 한 곳에서만 고친다.
 * 빌드할 때 vite.config.ts가 그 값을 여기로 넣어 준다 — 이 파일에서 주소를 직접 쓰지 않는다.
 */
export const SITE_NAME = '양면사주';
/** 두 가지 풀이 모드 이름 */
export const MODE_NAME = { A: '정통 직설 사주', B: '내편 응원 사주' } as const;
/** 정식 주소 (끝에 /) — canonical·sitemap·OG·공유 링크의 기준 */
export const SITE_URL: string = __SITE_URL__;
/** 사이트 안 링크의 기준 경로 (vite base) */
export const BASE: string = import.meta.env.BASE_URL || '/';
export const href = (path = '') => BASE + path.replace(/^\//, '');
export const absUrl = (path = '') => SITE_URL + path.replace(/^\//, '');

/** Google AdSense — 승인된 게시자 ID (site.config.json) */
export const ADSENSE_CLIENT: string = __ADSENSE_CLIENT__;
/**
 * Google Analytics 4 측정 ID (예: G-XXXXXXXXXX). site.config.json의 GA_MEASUREMENT_ID에 넣는다.
 * 비어 있으면 GA 태그를 아예 넣지 않는다.
 */
export const GA_MEASUREMENT_ID: string = __GA_MEASUREMENT_ID__;
/**
 * 광고 단위 ID. AdSense 콘솔에서 광고 단위를 만든 뒤 숫자 ID를 넣으면 해당 자리에 광고가 나온다.
 * 비어 있으면 그 자리는 display:none (자동 광고는 스크립트가 알아서 배치).
 */
export const AD_SLOTS: Record<'top' | 'middle' | 'bottom', string> = { top: '', middle: '', bottom: '' };

/** 문의 이메일 — 운영자가 직접 채워 넣는다. 비어 있으면 문의 페이지에 GitHub 이슈 링크로 안내 */
export const CONTACT_EMAIL = '';

export const NEW_YEAR = 2027;
