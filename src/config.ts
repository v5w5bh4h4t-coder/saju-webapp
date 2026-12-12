/**
 * 사이트 설정 — 배포 환경에 따라 바뀌는 값은 여기와 빌드 환경변수에서만 관리한다.
 *  - VITE_SITE_URL : 정식 주소 (canonical·sitemap·공유용). 끝에 / 포함.
 *  - BASE_PATH     : 서브 경로 배포 시 (예: GitHub Pages 프로젝트 사이트 /saju-webapp/)
 */
export const SITE_NAME = '양면사주';
/** 두 가지 풀이 모드 이름 */
export const MODE_NAME = { A: '정통 직설 사주', B: '내편 응원 사주' } as const;
export const SITE_URL: string = (import.meta.env.VITE_SITE_URL as string | undefined) || 'https://v5w5bh4h4t-coder.github.io/saju-webapp/';
/** 사이트 안 링크의 기준 경로 (vite base) */
export const BASE: string = import.meta.env.BASE_URL || '/';
export const href = (path = '') => BASE + path.replace(/^\//, '');
export const absUrl = (path = '') => SITE_URL + path.replace(/^\//, '');

/** Google AdSense — 승인된 게시자 ID */
export const ADSENSE_CLIENT = 'ca-pub-2750000457808966';
/**
 * 광고 단위 ID. AdSense 콘솔에서 광고 단위를 만든 뒤 숫자 ID를 넣으면 해당 자리에 광고가 나온다.
 * 비어 있으면 그 자리는 display:none (자동 광고는 스크립트가 알아서 배치).
 */
export const AD_SLOTS: Record<'top' | 'middle' | 'bottom', string> = { top: '', middle: '', bottom: '' };

/** 문의 이메일 — 운영자가 직접 채워 넣는다. 비어 있으면 문의 페이지에 GitHub 이슈 링크로 안내 */
export const CONTACT_EMAIL = '';

export const NEW_YEAR = 2027;
