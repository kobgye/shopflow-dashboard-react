import { describe, expect, it } from 'vitest';
import { formatCurrency, paginationRange } from './utils';

describe('formatCurrency', () => {
  it('formats USD with two decimals', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
    expect(formatCurrency(0)).toBe('$0.00');
  });
});

describe('paginationRange', () => {
  it('returns all pages when total is small', () => {
    expect(paginationRange(1, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('collapses the middle for large totals', () => {
    const r = paginationRange(6, 20);
    expect(r[0]).toBe(1);
    expect(r[r.length - 1]).toBe(20);
    expect(r).toContain('…');
    expect(r).toContain(6);
  });

  it('handles page 1 of many', () => {
    const r = paginationRange(1, 20);
    expect(r).toContain(1);
    expect(r).toContain(2);
    expect(r[r.length - 1]).toBe(20);
  });
});
