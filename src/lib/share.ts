/**
 * 공유 문구 — 명세 5절. shareCards 포맷 + 일주 데이터의 shareLine을 그대로 쓴다.
 * URL에는 일주와 모드만 넣는다 (s/gap-ja/ = 갑자·직설, s/gap-ja/cheer/ = 응원). 생년월일은 절대 넣지 않는다.
 * s/ 페이지는 빌드 때 만든 일주별 미리보기 이미지를 달고, 열리면 saju/?ilju=갑자&mode=A 로 넘어간다.
 */
import { SITE_NAME, absUrl } from '../config';
import { sajuData, type Mode, type Reading } from './match';
import type { SajuResult } from './saju';
import { sharePath } from './slugs';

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

/** siteUrl: 사이트 첫 주소 (끝에 /) */
export function shareTexts(r: SajuResult, reading: Reading, mode: Mode, siteUrl: string) {
  const m = mode === 'A' ? reading.modeA : reading.modeB;
  const card = sajuData().shareCards[mode === 'A' ? 'modeA' : 'modeB'];
  const core = shareCore(m.shareLine);
  // 옛 이름 해시태그가 데이터에 남아 있어도 사이트 이름(양면사주)으로 바꿔 쓴다
  const rename = (t: string) => t.replace(/#(팩폭사주|내편사주)/g, SITE_TAG);
  const x = rename(fillCard(card.x, r, core, siteUrl)).replace(/\s{2,}/g, ' ');
  const url = shareUrl(r.ilju, siteUrl, mode);
  const kakao = rename(fillCard(card.kakao, r, core, siteUrl)).replace(`${siteUrl}?ilju=${r.ilju}`, url);
  const tags = `#무료사주 ${SITE_TAG} #${r.ilju}사주`;
  return { x, kakao, url, core, tags, xIntent: xIntentUrl(x, url) };
}

export function shareUrl(ilju: string, siteUrl: string, mode: 'A' | 'B' = 'A') {
  return siteUrl + sharePath(ilju, mode);
}

/** 모든 공유 문구에 붙이는 사이트 해시태그 */
export const SITE_TAG = `#${SITE_NAME}`;

/**
 * 공유 링크는 지금 열린 주소(로컬·미리보기)가 아니라 site.config.json의 정식 주소로 만든다.
 * path는 사이트 안 경로 ('saju/', 'gunghap/' …)
 */
export const sharePageUrl = (path = '') => absUrl(path);

/** 사주 페이지 주소 */
export const sajuPageUrl = () => sharePageUrl('saju/');

/**
 * 카드 이미지 파일과 함께 공유 (폰 공유창). 파일 공유가 안 되는 환경이면 기존 텍스트 공유로 대신한다.
 * makeFile은 버튼을 누른 뒤에 만들므로, 사용자 동작이 끊기지 않게 미리 만들어 둔 파일을 넘기는 편이 좋다.
 */
export async function shareWithCard(opts: { file: File | null; title: string; text: string; url: string; toast: (m: string) => void }) {
  const { file, title, text, url, toast } = opts;
  if (file && typeof navigator !== 'undefined' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title, text, url });
      return;
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return;
      // 파일 공유가 막히면(권한·용량 등) 텍스트 공유로
    }
  }
  await shareOrCopy(title, text, toast, url);
}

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

/** 점수 공유 해시태그 */
export const SCORE_TAGS = `${SITE_TAG} #무료사주`;

/**
 * 점수 공유 문구 — X용과 복사용. line은 말투(직설/응원)별 한 줄이라 모드마다 문구가 달라진다.
 * label: '오늘 내 사주 점수' / '내 사주 점수'. 생년월일은 넣지 않는다.
 */
export function scoreShareTexts(o: { label: string; score: number; line: string; url: string }) {
  const x = `${o.label} ${o.score}점. ${o.line} ${SCORE_TAGS}`;
  const copy = `${o.line}\n${o.label} ${o.score}점\n${o.url}`;
  return { x, copy, xIntent: xIntentUrl(x, o.url) };
}
