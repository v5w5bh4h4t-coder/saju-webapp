/**
 * 점수 카드 이미지 — 1080×1080 정사각형(X·인스타에 올리기 좋은 비율).
 * 외부 라이브러리 없이 canvas로 그린다. 생년월일은 카드에 넣지 않는다 (일주·점수·한 줄만).
 */
export interface ScoreCardData {
  mode: 'A' | 'B';
  modeName: string;
  ilju: string;
  hanja: string;
  sub: string;
  line: string;
  total: number | null;
  items: { label: string; value: number; color: string }[];
  site: string;
  /** 게이지 안 라벨 (기본 '종합'). 일주만 아는 경우 '일주 종합' */
  totalLabel?: string;
  /** 분야별 점수가 없을 때 막대 자리에 쓰는 안내 */
  note?: string;
}

export const CARD_SIZE = 1080;
const FONT = '"Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
const C = { ink: '#191f28', ink2: '#4e5968', muted: '#66707d', line: '#e8ebee', soft: '#f4f5f7', ju: '#f04438', juSoft: '#fff1f0', cheong: '#12a072', cheongSoft: '#e9f8f2' };

/** 카드에 쓰는 글자만큼 웹폰트 조각을 미리 불러온다 (동적 서브셋이라 글자마다 파일이 다르다) */
export async function loadCardFonts(d: ScoreCardData) {
  if (typeof document === 'undefined' || !document.fonts?.load) return;
  const text = [d.modeName, d.ilju, '일주', d.hanja, d.sub, d.line, d.site, d.totalLabel ?? '', d.note ?? '', '양면사주 종합 점 무료 사주 #', ...d.items.map((i) => i.label), '0123456789'].join('');
  try {
    await Promise.all([800, 700, 600].map((w) => document.fonts.load(`${w} 40px ${FONT}`, text)));
  } catch { /* 글꼴을 못 불러와도 시스템 글꼴로 그린다 */ }
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const font = (w: number, px: number) => `${w} ${px}px ${FONT}`;

/** 한글은 글자 단위로, 가능하면 띄어쓰기에서 줄을 나눈다 */
export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const word of text.split(' ')) {
    const next = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) { cur = next; continue; }
    if (cur) lines.push(cur);
    cur = '';
    // 한 단어가 너무 길면 글자 단위로 자른다
    for (const ch of word) {
      if (ctx.measureText(cur + ch).width > maxWidth) { lines.push(cur); cur = ch; } else cur += ch;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last && ctx.measureText(last + '…').width > maxWidth) last = last.slice(0, -1);
    kept[maxLines - 1] = last + '…';
    return kept;
  }
  return lines;
}

const mascotCache = new Map<string, Promise<HTMLImageElement | null>>();
/** 카드에 넣을 마스코트 이미지를 불러온다. 실패하면 null — 캐릭터 없이 그린다 */
export function loadMascotImage(src: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  let p = mascotCache.get(src);
  if (!p) {
    p = new Promise((res) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => res(img);
      img.onerror = () => { mascotCache.delete(src); res(null); };
      img.src = src;
    });
    mascotCache.set(src, p);
  }
  return p;
}

/** 마스코트 자리 (오른쪽 위, 일주 글자 옆) */
export const MASCOT_BOX = { size: 220, right: 70, top: 150 };

export function drawScoreCard(canvas: HTMLCanvasElement, d: ScoreCardData, mascot?: HTMLImageElement | null) {
  const S = CARD_SIZE;
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const accent = d.mode === 'A' ? C.ju : C.cheong;
  const accentSoft = d.mode === 'A' ? C.juSoft : C.cheongSoft;
  const P = 88;

  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, S, S);
  ctx.textBaseline = 'alphabetic';

  drawHeader(ctx, d.mode, d.modeName, P);

  // 마스코트 — 일주 글자 오른쪽, 연한 모드 색 동그라미 위
  if (mascot) {
    const { size, right, top } = MASCOT_BOX;
    const mx = S - right - size, cx = mx + size / 2, cy = top + size / 2;
    ctx.fillStyle = accentSoft;
    ctx.beginPath(); ctx.arc(cx, cy + 6, size * 0.47, 0, Math.PI * 2); ctx.fill();
    const m = size * 0.86;
    ctx.drawImage(mascot, cx - m / 2, cy - m / 2 + 4, m, m);
  }

  // 일주
  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = font(800, 112);
  const iljuText = `${d.ilju}일주`;
  ctx.fillText(iljuText, P, 300);
  const iw = ctx.measureText(iljuText).width;
  ctx.fillStyle = C.muted;
  ctx.font = font(600, 44);
  ctx.fillText(d.hanja, P + iw + 20, 300);
  ctx.font = font(600, 34);
  ctx.fillText(d.sub, P, 356);

  let lineTop = 440;
  if (d.total != null) {
    // 종합 점수 링
    const cx = P + 150, cy = 560, r = 128;
    ctx.lineCap = 'round';
    ctx.lineWidth = 26;
    ctx.strokeStyle = C.soft;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = accent;
    const pct = Math.max(0, Math.min(1, (d.total - 50) / 50));
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = C.muted; ctx.font = font(700, 28);
    ctx.fillText(d.totalLabel ?? '종합', cx, cy - 46);
    ctx.fillStyle = C.ink; ctx.font = font(800, 104);
    ctx.fillText(String(d.total), cx, cy + 46);

    // 지표 막대 3개 (분야별 점수가 없으면 그 자리에 안내 한 줄)
    const bx = P + 370, bwid = S - P - bx;
    if (!d.items.length && d.note) {
      ctx.textAlign = 'left'; ctx.fillStyle = C.ink2; ctx.font = font(700, 34);
      const nl = wrapText(ctx, d.note, bwid, 3);
      nl.forEach((l, i) => ctx.fillText(l, bx, cy - ((nl.length - 1) * 50) / 2 + 12 + i * 50));
    }
    d.items.slice(0, 3).forEach((it, i) => {
      const y = 470 + i * 100;
      ctx.textAlign = 'left';
      ctx.fillStyle = C.ink2; ctx.font = font(700, 32);
      ctx.fillText(it.label, bx, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = C.ink; ctx.font = font(800, 40);
      ctx.fillText(`${it.value}`, bx + bwid - 34, y + 2);
      ctx.fillStyle = C.muted; ctx.font = font(700, 26);
      ctx.fillText('점', bx + bwid, y + 2);
      rr(ctx, bx, y + 22, bwid, 18, 9); ctx.fillStyle = C.soft; ctx.fill();
      rr(ctx, bx, y + 22, Math.max(18, (bwid * it.value) / 100), 18, 9); ctx.fillStyle = it.color; ctx.fill();
    });
    lineTop = 750;
  }

  // 한 줄 문구
  const boxH = S - P - 70 - lineTop;
  rr(ctx, P, lineTop, S - P * 2, boxH, 36);
  ctx.fillStyle = accentSoft; ctx.fill();
  const fs = d.total != null ? 44 : 56;
  ctx.font = font(800, fs);
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'left';
  const lines = wrapText(ctx, `“${d.line}”`, S - P * 2 - 96, d.total != null ? 3 : 5);
  const lh = fs * 1.42;
  const startY = lineTop + boxH / 2 - ((lines.length - 1) * lh) / 2 + fs * 0.36;
  lines.forEach((l, i) => ctx.fillText(l, P + 48, startY + i * lh));

  drawFooter(ctx, d.site, accent, P);
}

/** 로고(반반 동그라미)+이름, 오른쪽 위 모드 배지 */
function drawHeader(ctx: CanvasRenderingContext2D, mode: 'A' | 'B', modeName: string, P: number) {
  const S = CARD_SIZE;
  const accent = mode === 'A' ? C.ju : C.cheong;
  const lx = P + 30, ly = P + 30;
  ctx.fillStyle = C.cheong;
  ctx.beginPath(); ctx.arc(lx, ly, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.ju;
  ctx.beginPath(); ctx.arc(lx, ly, 30, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.font = font(800, 42);
  ctx.textAlign = 'left';
  ctx.fillText('양면사주', lx + 46, ly + 15);

  ctx.font = font(700, 30);
  const bw = ctx.measureText(modeName).width + 52;
  rr(ctx, S - P - bw, ly - 30, bw, 60, 30);
  ctx.fillStyle = accent; ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(modeName, S - P - bw / 2, ly + 11);
}

function drawFooter(ctx: CanvasRenderingContext2D, site: string, accent: string, P: number) {
  const S = CARD_SIZE;
  ctx.font = font(600, 28);
  ctx.fillStyle = C.muted;
  ctx.textAlign = 'left';
  ctx.fillText(`무료 사주 · ${site}`, P, S - P + 8);
  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = font(700, 28);
  ctx.fillText('#양면사주', S - P, S - P + 8);
}

/** 점수 링 (50~100점을 한 바퀴로) */
function drawRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, value: number, label: string, accent: string, numPx: number) {
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.round(r * 0.2);
  ctx.strokeStyle = C.soft;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = accent;
  const pct = Math.max(0, Math.min(1, (value - 50) / 50));
  ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = C.muted; ctx.font = font(700, Math.round(numPx * 0.28));
  ctx.fillText(label, cx, cy - numPx * 0.45);
  ctx.fillStyle = C.ink; ctx.font = font(800, numPx);
  ctx.fillText(String(value), cx, cy + numPx * 0.45);
}

/** 궁합 카드 — 두 사람의 일주·점수·한 줄만 (생년월일은 넣지 않는다) */
export interface GunghapCardData {
  mode: 'A' | 'B';
  modeName: string;
  a: string;
  b: string;
  score: number;
  line: string;
  basis: string[];
  site: string;
  /** 이름 뒤에 붙는 말 (기본 '일주'). 띠 궁합은 이름에 '띠'가 들어 있어 빈 문자열 */
  suffix?: string;
}

export async function loadGunghapCardFonts(d: GunghapCardData) {
  if (typeof document === 'undefined' || !document.fonts?.load) return;
  const text = [d.modeName, d.a, d.b, d.line, d.site, ...d.basis, '양면사주 우리 궁합 일주 띠 × 점 무료 사주 #“”…', '0123456789'].join('');
  try {
    await Promise.all([800, 700, 600].map((w) => document.fonts.load(`${w} 40px ${FONT}`, text)));
  } catch { /* 시스템 글꼴로 그린다 */ }
}

export function drawGunghapCard(canvas: HTMLCanvasElement, d: GunghapCardData, mascot?: HTMLImageElement | null) {
  const S = CARD_SIZE;
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const accent = d.mode === 'A' ? C.ju : C.cheong;
  const accentSoft = d.mode === 'A' ? C.juSoft : C.cheongSoft;
  const P = 88;

  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, S, S);
  ctx.textBaseline = 'alphabetic';
  drawHeader(ctx, d.mode, d.modeName, P);

  // 두 사람의 일주 — 길면 글자 크기를 줄인다
  ctx.textAlign = 'center';
  ctx.fillStyle = C.ink;
  const suf = d.suffix ?? '일주';
  const pair = `${d.a}${suf} × ${d.b}${suf}`;
  let px = 84;
  ctx.font = font(800, px);
  while (ctx.measureText(pair).width > S - P * 2 && px > 48) { px -= 4; ctx.font = font(800, px); }
  ctx.fillText(pair, S / 2, 292);

  // 점수 링(왼쪽) + 캐릭터(오른쪽)
  const ringX = mascot ? 360 : S / 2, ringY = 500;
  drawRing(ctx, ringX, ringY, 140, d.score, '우리 궁합', accent, 112);
  if (mascot) {
    const size = 250, cx = 780, cy = ringY;
    ctx.fillStyle = accentSoft;
    ctx.beginPath(); ctx.arc(cx, cy + 6, size * 0.47, 0, Math.PI * 2); ctx.fill();
    const m = size * 0.86;
    ctx.drawImage(mascot, cx - m / 2, cy - m / 2 + 4, m, m);
  }

  // 근거 한 줄 (작게)
  if (d.basis[0]) {
    ctx.font = font(600, 28);
    ctx.fillStyle = C.muted;
    ctx.textAlign = 'center';
    ctx.fillText(wrapText(ctx, d.basis[0], S - P * 2, 1)[0], S / 2, 708);
  }

  // 한 줄 풀이
  const lineTop = 748;
  const boxH = S - P - 64 - lineTop;
  rr(ctx, P, lineTop, S - P * 2, boxH, 36);
  ctx.fillStyle = accentSoft; ctx.fill();
  const fs = 38;
  ctx.font = font(800, fs);
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'left';
  const lines = wrapText(ctx, `“${d.line}”`, S - P * 2 - 96, 3);
  const lh = fs * 1.42;
  const startY = lineTop + boxH / 2 - ((lines.length - 1) * lh) / 2 + fs * 0.36;
  lines.forEach((l, i) => ctx.fillText(l, P + 48, startY + i * lh));

  drawFooter(ctx, d.site, accent, P);
}

/** 공유 링크 미리보기(OG) 이미지 — 1200×630. 빌드 때 일주 60개 × 모드 2개를 미리 그린다 */
export interface OgCardData {
  mode: 'A' | 'B';
  modeName: string;
  ilju: string;
  sub: string;
  line: string;
  total: number;
  site: string;
}
export const OG_W = 1200;
export const OG_H = 630;

export function drawOgCard(canvas: HTMLCanvasElement, d: OgCardData, mascot?: HTMLImageElement | null) {
  canvas.width = OG_W;
  canvas.height = OG_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const accent = d.mode === 'A' ? C.ju : C.cheong;
  const accentSoft = d.mode === 'A' ? C.juSoft : C.cheongSoft;
  const P = 64;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, OG_W, OG_H);
  ctx.textBaseline = 'alphabetic';

  // 로고 + 이름
  const lx = P + 24, ly = P + 24;
  ctx.fillStyle = C.cheong;
  ctx.beginPath(); ctx.arc(lx, ly, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.ju;
  ctx.beginPath(); ctx.arc(lx, ly, 24, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.ink; ctx.font = font(800, 34); ctx.textAlign = 'left';
  ctx.fillText('양면사주', lx + 38, ly + 12);
  // 모드 배지 (로고 오른쪽)
  ctx.font = font(700, 24);
  const bw = ctx.measureText(d.modeName).width + 40;
  const bx = lx + 38 + ctx.measureText('양면사주').width * (34 / 24) + 22;
  rr(ctx, bx, ly - 22, bw, 44, 22); ctx.fillStyle = accent; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.fillText(d.modeName, bx + bw / 2, ly + 9);

  // 일주 이름 + 한자 + 보조 설명
  const colW = 700;
  ctx.textAlign = 'left'; ctx.fillStyle = C.ink;
  let px = 108;
  // 한자(癸酉)는 빌드 서버에 한자 글꼴이 없을 수 있어 미리보기 이미지에는 넣지 않는다
  ctx.font = font(800, px);
  ctx.fillText(`${d.ilju}일주`, P, 262);
  ctx.fillStyle = C.muted;
  ctx.font = font(600, 28);
  ctx.fillText(d.sub, P, 312);

  // 한 줄
  const boxTop = 350, boxH = 186;
  rr(ctx, P, boxTop, colW, boxH, 30); ctx.fillStyle = accentSoft; ctx.fill();
  px = 36;
  ctx.font = font(800, px); ctx.fillStyle = C.ink;
  const lines = wrapText(ctx, `“${d.line}”`, colW - 72, 3);
  const lh = px * 1.4;
  const startY = boxTop + boxH / 2 - ((lines.length - 1) * lh) / 2 + px * 0.36;
  lines.forEach((l, i) => ctx.fillText(l, P + 36, startY + i * lh));

  // 오른쪽: 종합 점수 링 + 캐릭터
  const cx = 1000;
  drawRing(ctx, cx, 238, 112, d.total, '일주 종합', accent, 92);
  if (mascot) {
    const size = 150, cy = 452;
    ctx.fillStyle = accentSoft;
    ctx.beginPath(); ctx.arc(cx, cy + 4, size * 0.47, 0, Math.PI * 2); ctx.fill();
    const m = size * 0.86;
    ctx.drawImage(mascot, cx - m / 2, cy - m / 2 + 3, m, m);
  }

  // 바닥글
  ctx.font = font(600, 24); ctx.fillStyle = C.muted; ctx.textAlign = 'left';
  ctx.fillText(`무료 사주 · ${d.site}`, P, OG_H - 40);
  ctx.textAlign = 'right'; ctx.fillStyle = accent; ctx.font = font(700, 24);
  ctx.fillText('#양면사주', OG_W - P, OG_H - 40);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((res) => canvas.toBlob((b) => res(b), 'image/png'));
}
