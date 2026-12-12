import { href } from '../config';

export type MascotMode = 'A' | 'B';

/**
 * 마스코트 이미지 주소 — public/mascot/. 빨간 캐릭터 = 정통 직설(A), 초록 캐릭터 = 내편 응원(B).
 * 캐릭터를 바꿀 때는 scripts/make-mascots.py로 이 파일들만 다시 만들면 된다.
 */
export const mascotSrc = (mode: MascotMode, size: 256 | 512 = 512) =>
  href(`mascot/${mode === 'A' ? 'direct' : 'cheer'}${size === 256 ? '-256' : ''}.webp`);

export const MASCOT_ALT: Record<MascotMode, string> = {
  A: '정통 직설 사주 마스코트 — 빨간 캐릭터',
  B: '내편 응원 사주 마스코트 — 초록 캐릭터',
};

/** 장식용 캐릭터. 옆에 모드 이름 글자가 있으면 decorative로 스크린리더에서 숨긴다 */
export function Mascot({ mode, size, className = '', decorative = true }: { mode: MascotMode; size: number; className?: string; decorative?: boolean }) {
  return (
    <img
      src={mascotSrc(mode, size > 128 ? 512 : 256)}
      srcSet={`${mascotSrc(mode, 256)} 256w, ${mascotSrc(mode, 512)} 512w`}
      sizes={`${size}px`}
      width={size} height={size}
      alt={decorative ? '' : MASCOT_ALT[mode]}
      aria-hidden={decorative || undefined}
      loading="lazy" decoding="async" draggable={false}
      className={`block shrink-0 select-none ${className}`}
    />
  );
}
