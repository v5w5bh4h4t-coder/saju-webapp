/**
 * 공유 문구 — 명세 5절. shareCards 포맷 + 일주 데이터의 shareLine을 그대로 쓴다.
 * URL에는 일주 코드와 모드만 넣는다 (saju/?ilju=갑자&mode=A). 생년월일은 절대 넣지 않는다.
 */
import { SITE_NAME, absUrl } from '../config';
import { sajuData, type Mode, type Reading } from './match';
import type { SajuResult } from './saju';

/** shareLine에 이미 "내 일주는 갑자(갑목)." 머리말이 있으면 떼어낸다 — 포맷에 같은 머리말이 있으므로 */
export function shareCore(shareLine: string): string {
  return shareLine.replace(/^내 일주는 [^.]*\)\.\s*/, '').trim();
}

function fillCard(tpl: string, r: SajuResult, line: string, siteUrl: string): string {
  return tpl
    .replace(/\{일주\}/g, r.ilju)
    .replace(/\(\{일간\} \{오행\}\)/g, `(${r.dayStem}${r.dayElement})`)
    .replace(/\{일간\}/g, r.dayStem)
    .replace(/\{오행\}/g, r.dayElement)
    .replace(/\{shareLine\}/g, line)
    .replace(/\{siteUrl\}/g, siteUrl)
    .replace(/\s+$/, '');
}

export function shareTexts(r: SajuResult, reading: Reading, mode: Mode, siteUrl: string) {
  const m = mode === 'A' ? reading.modeA : reading.modeB;
  const card = sajuData().shareCards[mode === 'A' ? 'modeA' : 'modeB'];
  const core = shareCore(m.shareLine);
  // 옛 이름 해시태그가 데이터에 남아 있어도 사이트 이름(양면사주)으로 바꿔 쓴다
  const rename = (t: string) => t.replace(/#(팩폭사주|내편사주)/g, SITE_TAG);
  const x = rename(fillCard(card.x, r, core, siteUrl)).replace(/\s{2,}/g, ' ');
  const kakao = rename(fillCard(card.kakao, r, core, siteUrl)).replace(`?ilju=${r.ilju}`, `?ilju=${encodeURIComponent(r.ilju)}&mode=${mode}`);
  const url = shareUrl(r.ilju, siteUrl, mode);
  const tags = `#무료사주 ${SITE_TAG} #${r.ilju}사주`;
  return { x, kakao, url, core, tags, xIntent: xIntentUrl(x, url) };
}

export function shareUrl(ilju: string, siteUrl: string, mode?: 'A' | 'B') {
  return `${siteUrl}?ilju=${encodeURIComponent(ilju)}${mode ? `&mode=${mode}` : ''}`;
}

/** 모든 공유 문구에 붙이는 사이트 해시태그 */
export const SITE_TAG = `#${SITE_NAME}`;

/**
 * 공유 링크는 지금 열린 주소(로컬·미리보기)가 아니라 site.config.json의 정식 주소로 만든다.
 * path는 사이트 안 경로 ('saju/', 'gunghap/' …)
 */
export const sharePageUrl = (path = '') => absUrl(path);

/** 사주 페이지 주소 (공유 링크의 기준) */
export const sajuPageUrl = () => sharePageUrl('saju/');

/** 공유 버튼 공통: navigator.share → 안 되면 클립보드 복사 */
export async function shareOrCopy(title: string, text: string, toast: (m: string) => void, url?: string) {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return;
    }
  }
  const ok = await copyText(url ? `${text}\n${url}` : text);
  toast(ok ? '복사했어요. 카톡 대화창에 붙여넣어 주세요.' : '복사에 실패했어요. 길게 눌러 직접 복사해 주세요.');
}

export const xIntentUrl = (text: string, url: string) =>
  `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* 아래 대체 방식 */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  document.body.removeChild(ta);
  return ok;
}
