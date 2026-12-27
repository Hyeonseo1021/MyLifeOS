import { getLocalYMD } from './date';

describe('getLocalYMD', () => {
  it('자정 직후에도 현지 날짜를 반환한다', () => {
    expect(getLocalYMD(new Date(2026, 11, 27, 0, 5))).toBe('2026-12-27');
  });

  it('자정 직전에도 현지 날짜를 반환한다', () => {
    expect(getLocalYMD(new Date(2026, 0, 1, 23, 55))).toBe('2026-01-01');
  });
});
