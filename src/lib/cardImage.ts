/**
 * 점수 카드(1080×1080) PNG 저장 — 결과 화면과 홈 오늘 점수가 같이 쓴다.
 * 휴대폰은 공유창(이미지 저장·앱으로 보내기), 그 밖에는 파일로 내려받는다. 카드에는 생년월일이 없다.
 */
import { canvasToBlob, drawScoreCard, loadCardFonts, loadMascotImage, type ScoreCardData } from './scorecard';

export async function renderScoreCard(data: ScoreCardData, mascotUrl: string, canvas: HTMLCanvasElement = document.createElement('canvas')) {
  const [, img] = await Promise.all([loadCardFonts(data), loadMascotImage(mascotUrl)]);
  drawScoreCard(canvas, data, img);
  return canvasToBlob(canvas);
}

export async function saveScoreCard(o: {
  data: ScoreCardData; mascotUrl: string; fileName: string; title: string; toast: (m: string) => void; canvas?: HTMLCanvasElement;
}): Promise<void> {
  try {
    const blob = await renderScoreCard(o.data, o.mascotUrl, o.canvas);
    if (!blob) throw new Error('blob');
    const file = new File([blob], o.fileName, { type: 'image/png' });
    const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
    if (touch && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: o.title });
        return;
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = o.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    o.toast('카드 이미지를 저장했어요.');
  } catch {
    o.toast('이미지를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.');
  }
}
