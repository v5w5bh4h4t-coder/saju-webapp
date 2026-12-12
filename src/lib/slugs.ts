import { BRANCHES, SIXTY, type Branch, type Stem } from './constants';

const STEM_ROMA: Record<Stem, string> = { 갑: 'gap', 을: 'eul', 병: 'byeong', 정: 'jeong', 무: 'mu', 기: 'gi', 경: 'gyeong', 신: 'sin', 임: 'im', 계: 'gye' };
const BRANCH_ROMA: Record<Branch, string> = { 자: 'ja', 축: 'chuk', 인: 'in', 묘: 'myo', 진: 'jin', 사: 'sa', 오: 'o', 미: 'mi', 신: 'sin', 유: 'yu', 술: 'sul', 해: 'hae' };
export const TTI_SLUG: Record<Branch, string> = {
  자: 'jwi', 축: 'so', 인: 'horangi', 묘: 'tokki', 진: 'yong', 사: 'baem', 오: 'mal', 미: 'yang', 신: 'wonsungi', 유: 'dak', 술: 'gae', 해: 'dwaeji',
};

export const iljuSlug = (code: string) => `${STEM_ROMA[code[0] as Stem]}-${BRANCH_ROMA[code[1] as Branch]}`;
export const iljuPath = (code: string) => `ilju/${iljuSlug(code)}/`;
/** 공유 링크 경로 — 일주별 미리보기(OG) 이미지가 붙은 정적 페이지. 응원 모드는 /cheer/ */
export const sharePath = (code: string, mode: 'A' | 'B' = 'A') => `s/${iljuSlug(code)}/${mode === 'B' ? 'cheer/' : ''}`;
export const ttiPath = (b: Branch) => `tti/${TTI_SLUG[b]}/`;
export const ALL_ILJU = SIXTY;
export const ALL_TTI = BRANCHES;
