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

describe('오늘의 운세 (daily-fortune-data.json)', async () => {
  const { DAILY_SECTIONS, dailyFortuneOf, todayFortune } = await import('./daily');
  const { getTenGod } = await import('manseryeok');
  const { STEMS } = await import('./constants');
  it('모든 일간 × 일진 천간 조합에 십신 데이터가 있다', () => {
    for (const me of STEMS) for (const day of STEMS) {
      const f = dailyFortuneOf(getTenGod(me, day));
      expect(f, `${me}/${day}`).not.toBeNull();
      expect(f!.headline.length).toBeGreaterThan(0);
      expect(f!.total.length).toBeGreaterThan(0);
      for (const [k] of DAILY_SECTIONS) expect(f![k].length, `${me}/${day}/${k}`).toBeGreaterThan(0);
    }
  });
  it('오늘 일진에 맞는 십신을 고른다', () => {
    const r = iljuOnlyResult('갑자');
    const day = todayPillar(new Date(2026, 11, 12, 12)); // 경신일 → 갑목에게 경금은 편관
    expect(day.stem).toBe('경');
    const t = todayFortune(r, day)!;
    expect(t.tenGod).toBe('편관');
    expect(t.fortune.headline).toBe('긴장감이 감도는 날');
  });
});

describe('마스코트 이미지', () => {
  it('두 모드 캐릭터 파일이 모두 있다', async () => {
    const { existsSync } = await import('node:fs');
    for (const f of ['direct', 'direct-256', 'cheer', 'cheer-256']) {
      expect(existsSync(new URL(`../../public/mascot/${f}.webp`, import.meta.url)), f).toBe(true);
    }
  });
});

describe('광고 슬롯 스위치', () => {
  it('site.config.json의 ADS_ENABLED가 꺼져 있으면 모든 자리가 꺼진다', async () => {
    const { ADS_ENABLED, adSlotId } = await import('../config');
    const cfg = JSON.parse(readFileSync(new URL('../../site.config.json', import.meta.url), 'utf8'));
    expect(ADS_ENABLED).toBe(cfg.ADS_ENABLED);
    for (const k of ['homeTop', 'resultMiddle', 'resultBottom', 'columnMiddle', 'bottom'] as const) {
      expect(adSlotId(k)).toBe(cfg.ADS_ENABLED ? cfg.AD_SLOTS[k] : '');
    }
    expect(Object.keys(cfg.AD_SLOTS).sort()).toEqual(['bottom', 'columnMiddle', 'homeTop', 'resultBottom', 'resultMiddle']);
  });
  it('ID가 빈 자리는 아무것도 그리지 않는다 (빈 상자 없음)', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { createElement } = await import('react');
    const { AdSlot } = await import('../components/ui');
    for (const k of ['homeTop', 'resultMiddle', 'resultBottom', 'columnMiddle', 'bottom'] as const) {
      expect(renderToStaticMarkup(createElement(AdSlot, { slot: k, label: k, isStatic: true }))).toBe('');
    }
  });
  it('자동 광고(페이지 수준 광고)를 켜는 코드가 없다', () => {
    for (const f of ['scripts/site.mjs', 'scripts/prerender.mjs', 'src/components/ui.tsx', 'index.html']) {
      const s = readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
      expect(s, f).not.toMatch(/enable_page_level_ads|google_ad_client|data-ad-format="autorelaxed"/);
    }
  });
});

describe('검색 소유확인 메타 태그', () => {
  it('값이 비어 있으면 출력하지 않고, 넣으면 그 태그만 나온다', async () => {
    const { verificationMeta, parseVerification } = await import('../../scripts/site.mjs');
    expect(verificationMeta({ google: '', naver: '' })).toEqual([]);
    expect(verificationMeta({ google: 'abc123' })).toEqual(['<meta name="google-site-verification" content="abc123">']);
    expect(verificationMeta({ naver: 'n1' })).toEqual(['<meta name="naver-site-verification" content="n1">']);
    // 태그를 통째로 붙여 넣어도 content 값만
    expect(parseVerification('<meta name="naver-site-verification" content="xyz_9" />')).toBe('xyz_9');
    expect(parseVerification('  ')).toBe('');
  });
});
