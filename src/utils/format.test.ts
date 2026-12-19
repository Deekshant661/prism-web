import { describe, expect, it } from 'vitest';
import {
  categoryLabel,
  formatCurrency,
  formatExpenseRatio,
  formatINR,
  formatINRShort,
  formatPercent,
  formatReturn,
  formatScore,
} from './format';

describe('null handling', () => {
  it('returns an em dash for null values', () => {
    expect(formatReturn(null)).toBe('—');
    expect(formatCurrency(null)).toBe('—');
    expect(formatScore(null)).toBe('—');
    expect(formatExpenseRatio(null)).toBe('—');
    expect(formatPercent(null)).toBe('—');
  });
});

describe('formatReturn', () => {
  it('adds a plus sign only to positive values', () => {
    expect(formatReturn(12.345)).toBe('+12.3%');
    expect(formatReturn(-4.5)).toBe('-4.5%');
    expect(formatReturn(0)).toBe('0.0%');
  });
});

describe('simple formatters', () => {
  it('formats score, expense ratio and percent', () => {
    expect(formatScore(78.456)).toBe('78.5');
    expect(formatExpenseRatio(0.5)).toBe('0.50%');
    expect(formatPercent(12.3456, 2)).toBe('12.35%');
    expect(formatPercent(12.3456)).toBe('12.3%');
  });

  it('formats AUM in crores with Indian grouping', () => {
    expect(formatCurrency(1234567)).toBe('₹12,34,567 Cr');
  });
});

describe('categoryLabel', () => {
  it('maps known categories and passes unknown ones through', () => {
    expect(categoryLabel('MID_CAP')).toBe('Mid Cap');
    expect(categoryLabel('ALL')).toBe('All Categories');
    expect(categoryLabel('SOMETHING_NEW')).toBe('SOMETHING_NEW');
  });
});

describe('formatINR', () => {
  it.each([
    [0, '₹0'],
    [999, '₹999'],
    [1000, '₹1,000'],
    [500000, '₹5,00,000'],
    [10000000, '₹1,00,00,000'],
    [-123456, '-₹1,23,456'],
  ])('%d -> %s', (input, expected) => {
    expect(formatINR(input)).toBe(expected);
  });
});

describe('formatINRShort', () => {
  it.each([
    [500, '₹500'],
    [50000, '₹50K'],
    [1500, '₹1.5K'],
    [500000, '₹5L'],
    [1500000, '₹15L'],
    [10000000, '₹1Cr'],
    [150000000, '₹15Cr'],
    [-500000, '-₹5L'],
  ])('%d -> %s', (input, expected) => {
    expect(formatINRShort(input)).toBe(expected);
  });
});
