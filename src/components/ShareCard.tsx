import type { Mode, Reading } from '../lib/match';
import type { SajuResult } from '../lib/saju';
import { copyText, currentSiteUrl, shareTexts } from '../lib/share';
import { SectionHead } from './ui';

/** 오늘의 한 줄 + X / 카카오톡 / 링크 복사. 카카오 SDK 없이 navigator.share → 클립보드 */
export function ShareCard({ result, reading, mode, toast }: { result: SajuResult; reading: Reading; mode: Mode; toast: (m: string) => void }) {
  const s = shareTexts(result, reading, mode, currentSiteUrl());

  async function shareKakao() {
    if (navigator.share) {
      try {
        await navigator.share({ title: '무료 사주 결과', text: s.kakao });
        return;
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return;
      }
    }
    toast((await copyText(s.kakao)) ? '복사했습니다. 카톡 대화창에 붙여넣어 주세요.' : '복사에 실패했어요. 길게 눌러 직접 복사해 주세요.');
  }
  async function copyLink() {
    toast((await copyText(s.url)) ? '복사했습니다.' : '복사에 실패했어요.');
  }

  return (
    <article className="card mt-4" id="sec-share">
      <SectionHead kicker="오늘의 한 줄" title={mode === 'A' ? '팩폭 한 줄' : '응원 한 줄'} />
      <figure className={`m-0 rounded-[20px] p-5 text-center ${mode === 'A' ? 'bg-ink text-paper' : 'bg-cheong text-white'}`}>
        <p className="m-0 text-[13px] font-bold tracking-widest opacity-75">내 일주는 {result.ilju}({result.dayStem}{result.dayElement})</p>
        <blockquote className="h-serif m-0 mt-2 text-[22px] leading-snug font-black">{s.core}</blockquote>
        <figcaption className="mt-3 text-[13px] opacity-75">{s.tags}</figcaption>
      </figure>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <a className="btn bg-ink text-paper" href={s.xIntent} target="_blank" rel="noopener noreferrer">X에 공유하기</a>
        <button type="button" className="btn bg-[#fee500] text-[#191919]" onClick={shareKakao}>카톡으로 공유하기</button>
        <button type="button" className="btn-ghost" onClick={copyLink}>링크 복사</button>
      </div>
      <p className="m-0 mt-3 text-[13px] text-muted">공유 링크에는 일주({result.ilju})만 담겨요. 생년월일은 들어가지 않아요.</p>
    </article>
  );
}
