import { describe, expect, it } from 'vitest';
import { SIXTY } from './constants';
import { luckyNumbers } from './lotto';
import { iljuOnlyResult } from './saju';

describe('행운 번호 분포', () => {
  it('연속 번호가 무작위 수준 (평균 인접 쌍 ≈ 0.67)', () => {
    let pairs = 0, n = 0;
    const hist = new Array(46).fill(0);
    for (const code of SIXTY) {
      for (let w = 0; w < 52; w++) {
        const nums = luckyNumbers(iljuOnlyResult(code), new Date(2026, 0, 5 + w * 7)).numbers;
        nums.forEach((x) => hist[x]++);
        for (let i = 1; i < nums.length; i++) if (nums[i] - nums[i - 1] === 1) pairs++;
        n++;
      }
    }
    const mean = pairs / n;
    console.log('mean adjacent pairs', mean.toFixed(2));
    expect(mean).toBeLessThan(1.0);
    // 1~45가 고르게 나온다 (최소 빈도가 평균의 절반 이상)
    const avg = (n * 6) / 45;
    expect(Math.min(...hist.slice(1))).toBeGreaterThan(avg * 0.5);
  });
});
