import { useState } from 'react';
import { MODE_NAME, SITE_URL } from '../config';
import { BRANCH_ANIMAL, BRANCH_HANJA, STEM_HANJA } from '../lib/constants';
import { saveScoreCard } from '../lib/cardImage';
import type { Mode } from '../lib/match';
import type { SajuResult } from '../lib/saju';
import { copyText, scoreShareTexts, sharePageUrl, shareOrCopy } from '../lib/share';
import { iljuSlug } from '../lib/slugs';
import { mascotSrc } from './Mascot';

/** 홈 오늘 점수 공유 — X / 카톡 / 텍스트 복사 / 카드 이미지 저장. 문구와 카드는 고른 말투를 따른다 */
export function TodayShare({ result, score, line, mode, dateLabel, toast }: {
  result: SajuResult; score: number; line: string; mode: Mode; dateLabel: string; toast: (m: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const url = sharePageUrl('');
  const t = scoreShareTexts({ label: '오늘 내 사주 점수', score, line, url });

  async function copy() {
    toast((await copyText(t.copy)) ? '복사됐어요.' : '복사에 실패했어요. 길게 눌러 직접 복사해 주세요.');
  }
  async function save() {
    if (busy) return;
    setBusy(true);
    await saveScoreCard({
      data: {
        mode, modeName: MODE_NAME[mode], ilju: result.ilju,
        hanja: STEM_HANJA[result.dayStem] + BRANCH_HANJA[result.dayBranch],
        // 생년월일 대신 오늘 날짜와 일주 정보만
        sub: `${dateLabel} · 일간 ${result.dayStem}${result.dayElement} · ${BRANCH_ANIMAL[result.dayBranch]}의 자리`,
        line, total: score, totalLabel: '오늘 점수', items: [],
        note: '생년월일을 넣으면 재물·연애·직업 점수까지 나와요',
        site: SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      },
      mascotUrl: mascotSrc(mode),
      fileName: `yangmyeonsaju-today-${iljuSlug(result.ilju)}-${mode === 'A' ? 'direct' : 'cheer'}.png`,
      title: '오늘 내 사주 점수',
      toast,
    });
    setBusy(false);
  }

  return (
    <div className="mt-5 border-t border-line pt-4" id="today-share">
      <p className="m-0 text-[14px] font-bold text-ink-2">오늘 점수 공유하기</p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <a className="btn bg-ink text-white" href={t.xIntent} target="_blank" rel="noopener noreferrer" id="today-share-x">X 공유</a>
        <button type="button" className="btn bg-[#fee500] text-[#191919]" onClick={() => shareOrCopy('오늘 내 사주 점수', `${t.x}`, toast, url)}>카톡 공유</button>
        <button type="button" className="btn-ghost" onClick={copy} id="today-share-copy">텍스트 복사</button>
        <button type="button" className="btn-ghost" onClick={save} disabled={busy} id="today-share-image">{busy ? '만드는 중…' : '이미지 저장'}</button>
      </div>
    </div>
  );
}
