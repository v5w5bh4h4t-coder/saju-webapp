import type { Mode, Reading } from '../lib/match';
import type { SajuResult } from '../lib/saju';
import { copyText, sajuPageUrl, shareOrCopy, shareTexts } from '../lib/share';
import { SectionHead } from './ui';

/** 공유용 한 줄 + X / 카카오톡 / 링크 복사. 카카오 SDK 없이 navigator.share → 클립보드 */
export function ShareCard({ result, reading, mode, toast }: { result: SajuResult; reading: Reading; mode: Mode; toast: (m: string) => void }) {
  const s = shareTexts(result, reading, mode, sajuPageUrl());
  async function copyLink() {
    toast((await copyText(s.url)) ? '링크를 복사했어요.' : '복사에 실패했어요.');
  }
  return (
    <article className="card mt-4" id="sec-share">
      <SectionHead kicker="친구에게 보여 주기" title={mode === 'A' ? '내 사주 직설 한 줄' : '내 사주 응원 한 줄'} />
      <figure className={`m-0 rounded-[20px] p-6 text-center ${mode === 'A' ? 'bg-ink text-white' : 'bg-cheong text-white'}`}>
        <p className="m-0 text-[13px] font-bold opacity-75">내 일주는 {result.ilju}({result.dayStem}{result.dayElement})</p>
        <blockquote className="m-0 mt-2 text-[22px] leading-snug font-extrabold tracking-[-0.03em]">{s.core}</blockquote>
        <figcaption className="mt-3 text-[13px] opacity-75">{s.tags}</figcaption>
      </figure>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <a className="btn bg-ink text-white" href={s.xIntent} target="_blank" rel="noopener noreferrer">X에 공유하기</a>
        <button type="button" className="btn bg-[#fee500] text-[#191919]" onClick={() => shareOrCopy('무료 사주 결과', s.kakao, toast)}>카톡으로 공유하기</button>
        <button type="button" className="btn-ghost" onClick={copyLink}>링크 복사</button>
      </div>
      <p className="m-0 mt-3 text-[13px] text-muted">공유 링크에는 일주({result.ilju})만 담겨요. 생년월일은 들어가지 않아요.</p>
    </article>
  );
}
