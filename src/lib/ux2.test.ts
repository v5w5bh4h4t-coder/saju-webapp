import { describe, expect, it } from 'vitest';
import { checkDate, monthDone } from '../components/SajuForm';
import { scoreShareTexts } from './share';

describe('생년월일 칸', () => {
  it('월 칸 자동 이동 조건', () => {
    expect(monthDone('1')).toBe(false); // 10·11·12가 올 수 있다
    expect(monthDone('0')).toBe(false);
    expect(monthDone('3')).toBe(true);
    expect(monthDone('10')).toBe(true);
  });
  it('범위를 벗어나면 안내 문구', () => {
    expect(checkDate('', '', '')).toMatch(/모두 입력/);
    expect(checkDate('92', '10', '24')).toMatch(/4자리/);
    expect(checkDate('1992', '13', '24')).toMatch(/1부터 12/);
    expect(checkDate('1992', '0', '24')).toMatch(/1부터 12/);
    expect(checkDate('1992', '10', '32')).toMatch(/1부터 31/);
    expect(checkDate('1992', '10', '00')).toMatch(/1부터 31/);
    expect(checkDate('1992', '10', '24')).toBeNull();
  });
});

describe('점수 공유 문구', () => {
  it('X: 점수 + 한 줄 + 해시태그, 복사: 한 줄 + 점수 + 링크', () => {
    const t = scoreShareTexts({ label: '오늘 내 사주 점수', score: 82, line: '기회를 잘 잡아요.', url: 'https://yangmyeonsaju.kr/' });
    expect(t.x).toBe('오늘 내 사주 점수 82점. 기회를 잘 잡아요. #양면사주 #무료사주');
    expect(t.copy).toBe('기회를 잘 잡아요.\n오늘 내 사주 점수 82점\nhttps://yangmyeonsaju.kr/');
    expect(t.xIntent).toContain(encodeURIComponent('https://yangmyeonsaju.kr/'));
    expect(t.x + t.copy).not.toMatch(/\d{4}[.\-/년]\s?\d{1,2}/); // 생년월일 형태 없음
  });
});
