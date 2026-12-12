/**
 * 공유 문구 — 명세 5절. shareCards 포맷 + 일주 데이터의 shareLine을 그대로 쓴다.
 * URL에는 일주 코드만 넣는다 (?ilju=갑자). 생년월일은 절대 넣지 않는다.
 */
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
  const x = fillCard(card.x, r, core, siteUrl).replace(/\s{2,}/g, ' ');
  const kakao = fillCard(card.kakao, r, core, siteUrl);
  const url = shareUrl(r.ilju, siteUrl);
  const tags = mode === 'A' ? `#무료사주 #팩폭사주 #${r.ilju}사주` : `#무료사주 #내편사주 #${r.ilju}사주`;
  return { x, kakao, url, core, tags, xIntent: `https://twitter.com/intent/tweet?text=${encodeURIComponent(x)}&url=${encodeURIComponent(url)}` };
}

export function shareUrl(ilju: string, siteUrl: string) {
  return `${siteUrl}?ilju=${encodeURIComponent(ilju)}`;
}

/** 현재 페이지의 쿼리·해시를 뺀 주소 */
export function currentSiteUrl(): string {
  if (typeof location === 'undefined') return 'https://example.com/';
  return location.origin + location.pathname;
}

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
