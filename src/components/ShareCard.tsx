import { useEffect, useRef, useState } from 'react';
import { MODE_NAME, SITE_URL } from '../config';
import { BRANCH_ANIMAL, BRANCH_HANJA, STEM_HANJA } from '../lib/constants';
import type { Mode, Reading } from '../lib/match';
import type { SajuResult } from '../lib/saju';
import { iljuBaseScore, type ScoreItem } from '../lib/score';
import { canvasToBlob, drawScoreCard, loadCardFonts, loadMascotImage, type ScoreCardData } from '../lib/scorecard';
import { mascotSrc } from './Mascot';
import { copyText, sharePageUrl, shareOrCopy, shareTexts, shareWithCard } from '../lib/share';
import { iljuSlug } from '../lib/slugs';
import { SectionHead } from './ui';

/** 캔버스는 CSS 변수를 못 읽으니 지표 색은 hex로 */
const CARD_COLOR: Record<ScoreItem['key'], string> = {
  total: '#191f28', wealth: '#f59e0b', love: '#f2557b', career: '#0e9bab',
  strength: '#12a072', potential: '#f59e0b', resilience: '#0e9bab',
};

/** 공유: 점수 카드 이미지(1080×1080) 저장 + X / 카카오톡 / 링크 복사 */
export function ShareCard({ result, reading, mode, scores, toast }: {
  result: SajuResult; reading: Reading; mode: Mode; scores: ScoreItem[] | null; toast: (m: string) => void;
}) {
  const s = shareTexts(result, reading, mode, sharePageUrl(''));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /** 다 그린 카드를 PNG 파일로 미리 만들어 둔다 — 공유창은 버튼을 누른 그 순간에 열어야 해서 */
  const fileRef = useRef<File | null>(null);
  const [busy, setBusy] = useState(false);
  // 한글 파일 이름은 일부 브라우저가 'download'로 바꿔 버려서 영문으로
  const fileName = `yangmyeonsaju-${iljuSlug(result.ilju)}-${mode === 'A' ? 'direct' : 'cheer'}.png`;

  const data: ScoreCardData = {
    mode,
    modeName: MODE_NAME[mode],
    ilju: result.ilju,
    hanja: STEM_HANJA[result.dayStem] + BRANCH_HANJA[result.dayBranch],
    sub: `일간 ${result.dayStem}${result.dayElement} · ${BRANCH_ANIMAL[result.dayBranch]}의 자리`,
    line: s.core,
    // 공유 링크로 들어와 일주만 아는 경우에도 게이지는 그린다 (일주만으로 본 점수 — 링크 미리보기 이미지와 같은 값)
    total: scores ? scores[0].value : iljuBaseScore(result.ilju).value,
    ...(scores ? {} : { totalLabel: '일주 종합', note: '재물·연애·직업 점수는 생년월일을 넣으면 나와요' }),
    items: scores ? scores.slice(1).map((x) => ({ label: x.label, value: x.value, color: CARD_COLOR[x.key] })) : [],
    site: SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, ''), // 정식 주소 (site.config.json)
  };
  const key = JSON.stringify(data);

  useEffect(() => {
    let alive = true;
    const c = canvasRef.current;
    if (!c) return;
    fileRef.current = null;
    drawScoreCard(c, data); // 글꼴·캐릭터가 오기 전에도 일단 그린다
    Promise.all([loadCardFonts(data), loadMascotImage(mascotSrc(mode))]).then(async ([, img]) => {
      if (!alive) return;
      drawScoreCard(c, data, img);
      const blob = await canvasToBlob(c);
      if (alive && blob) fileRef.current = new File([blob], fileName, { type: 'image/png' });
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  async function saveImage() {
    const c = canvasRef.current;
    if (!c || busy) return;
    setBusy(true);
    try {
      const [, img] = await Promise.all([loadCardFonts(data), loadMascotImage(mascotSrc(mode))]);
      drawScoreCard(c, data, img);
      const blob = await canvasToBlob(c);
      if (!blob) throw new Error('blob');
      const file = new File([blob], fileName, { type: 'image/png' });
      // 휴대폰: 공유 시트로 열면 '이미지 저장'이나 X 앱으로 바로 보낼 수 있다
      const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
      if (touch && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: '내 사주 점수 카드' });
          return;
        } catch (e) {
          if ((e as DOMException)?.name === 'AbortError') return;
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('카드 이미지를 저장했어요.');
    } catch {
      toast('이미지를 만들지 못했어요. 카드를 길게 눌러 저장해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  async function shareCard() {
    let file = fileRef.current;
    if (!file && canvasRef.current) {
      const blob = await canvasToBlob(canvasRef.current);
      file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
    }
    await shareWithCard({ file, title: '내 사주 결과', text: `${s.x}`, url: s.url, toast });
  }

  async function copyLink() {
    toast((await copyText(s.url)) ? '링크를 복사했어요.' : '복사에 실패했어요.');
  }

  return (
    <article className="card mt-4" id="sec-share">
      <SectionHead kicker="친구에게 보여 주기" title="내 점수 카드" desc="X에 올리기 좋은 정사각형 카드예요. 생년월일은 들어가지 않아요." />
      <canvas ref={canvasRef} width={1080} height={1080} role="img"
        aria-label={`점수 카드: ${result.ilju}일주${data.total != null ? `, 종합 ${data.total}점` : ''}, ${s.core}`}
        className="mx-auto block aspect-square w-full max-w-[420px] rounded-[20px] border border-line" />
      <button type="button" onClick={saveImage} disabled={busy}
        className={`btn mt-4 w-full text-white disabled:opacity-60 ${mode === 'A' ? 'bg-ju-deep' : 'bg-cheong-deep'}`}>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {busy ? '만드는 중…' : '카드 이미지 저장'}
      </button>
      <button type="button" onClick={shareCard} className="btn-ghost mt-2 w-full" id="share-with-card">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden><path d="M12 15V4m0 0L7.5 8.5M12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        카드와 함께 공유
      </button>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <a className="btn bg-ink text-white" href={s.xIntent} target="_blank" rel="noopener noreferrer">X에 공유하기</a>
        <button type="button" className="btn bg-[#fee500] text-[#191919]" onClick={() => shareOrCopy('무료 사주 결과', s.kakao, toast)}>카톡으로 공유하기</button>
        <button type="button" className="btn-ghost" onClick={copyLink}>링크 복사</button>
      </div>
      <p className="m-0 mt-3 text-[13px] text-muted">&apos;카드와 함께 공유&apos;는 폰 공유창으로 카드 이미지와 링크를 같이 보내요. 공유 링크에는 일주({result.ilju})와 말투만 담겨요. {s.tags}</p>
    </article>
  );
}
