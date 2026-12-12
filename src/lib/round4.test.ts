import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ADSENSE_CLIENT, GA_MEASUREMENT_ID, SITE_URL, absUrl } from '../config';
import { SIXTY } from './constants';
import { weekKeyOf } from './lotto';
import { loadSajuData, matchReading } from './match';
import { iljuOnlyResult, todayPillar } from './saju';
import { SITE_TAG, sajuPageUrl, sharePageUrl, shareTexts } from './share';
import { dateKeyOf, msUntilNextMidnight } from './today';
import { SIGNS } from './zodiac';

beforeAll(async () => { await loadSajuData(); });

describe('사이트 설정은 site.config.json 한 곳', () => {
  const cfg = JSON.parse(readFileSync(new URL('../../site.config.json', import.meta.url), 'utf8'));
  it('앱 설정값이 site.config.json과 같다', () => {
    expect(SITE_URL).toBe(cfg.SITE_URL);
    expect(GA_MEASUREMENT_ID).toBe(cfg.GA_MEASUREMENT_ID);
    expect(ADSENSE_CLIENT).toBe(cfg.ADSENSE_CLIENT);
    expect(SITE_URL.endsWith('/')).toBe(true);
  });
  it('공유 링크는 정식 주소 기준', () => {
    expect(sajuPageUrl()).toBe(`${SITE_URL}saju/`);
    expect(sharePageUrl('gunghap/')).toBe(absUrl('gunghap/'));
  });
  it('소스·빌드 스크립트에 사이트 주소를 직접 쓰지 않는다', () => {
    for (const f of ['src/config.ts', 'src/lib/share.ts', 'scripts/prerender.mjs', 'vite.config.ts', 'index.html', '.github/workflows/deploy.yml']) {
      const s = readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
      expect(s, f).not.toContain('github.io/saju-webapp');
      expect(s, f).not.toContain(cfg.ADSENSE_CLIENT);
    }
  });
});

describe('오늘 날짜는 현지 자정에 바뀐다', () => {
  it('자정 직전·직후 날짜 키', () => {
    expect(dateKeyOf(new Date(2026, 11, 12, 23, 59, 59))).toBe('2026-12-12');
    expect(dateKeyOf(new Date(2026, 11, 13, 0, 0, 0))).toBe('2026-12-13');
    expect(dateKeyOf(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
    expect(dateKeyOf(new Date(2027, 0, 1, 0, 0, 1))).toBe('2027-01-01');
  });
  it('다음 자정까지 남은 시간', () => {
    expect(msUntilNextMidnight(new Date(2026, 11, 12, 23, 59, 59))).toBe(1000);
    expect(msUntilNextMidnight(new Date(2026, 11, 12, 0, 0, 0))).toBe(24 * 3600 * 1000);
    expect(msUntilNextMidnight(new Date(2026, 11, 31, 12, 0, 0))).toBe(12 * 3600 * 1000);
  });
  it('일진은 자정을 넘으면 다음 간지', () => {
    const a = todayPillar(new Date(2026, 11, 12, 23, 59));
    const b = todayPillar(new Date(2026, 11, 13, 0, 1));
    expect(a.stem + a.branch).not.toBe(b.stem + b.branch);
    // 같은 날 안에서는 시각과 상관없이 같다
    const c = todayPillar(new Date(2026, 11, 13, 23, 30));
    expect(b.stem + b.branch).toBe(c.stem + c.branch);
  });
  it('행운 번호 주는 월요일 0시에 바뀐다', () => {
    expect(weekKeyOf(new Date(2026, 11, 13, 23, 59))).toBe('2026-12-07'); // 일요일
    expect(weekKeyOf(new Date(2026, 11, 14, 0, 0))).toBe('2026-12-14'); // 월요일
  });
});

describe('공유 문구 해시태그는 양면사주로 통일', () => {
  it('사주 결과 X·카톡·태그', () => {
    expect(SITE_TAG).toBe('#양면사주');
    for (const code of SIXTY) {
      const r = iljuOnlyResult(code);
      for (const mode of ['A', 'B'] as const) {
        const s = shareTexts(r, matchReading(r), mode, sajuPageUrl());
        expect(s.x).toContain('#양면사주');
        expect(s.tags).toContain('#양면사주');
        expect(s.kakao).toContain('양면사주');
        expect(s.x + s.kakao + s.tags).not.toMatch(/팩폭|#내편사주/);
      }
    }
  });
  it('별자리 공유 한 줄', () => {
    for (const z of SIGNS) expect(z.shareLine).toContain('#양면사주');
  });
  it('컴포넌트 공유 문구에 사이트 태그', () => {
    for (const f of ['src/components/Home.tsx', 'src/components/Gunghap.tsx', 'src/components/NewYear.tsx']) {
      const s = readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
      expect(s, f).toContain('${SITE_TAG}');
      expect(s, f).not.toContain('location.origin');
    }
  });
});
