import { describe, expect, it } from 'vitest'

import {
  formatGrams,
  formatKcal,
  formatNumber,
  formatServing,
  formatServings,
} from '@/utils/format'

describe('formatKcal', () => {
  it('rounds to whole kilocalories', () => {
    expect(formatKcal(0)).toBe('0')
    expect(formatKcal(249.4)).toBe('249')
    expect(formatKcal(249.5)).toBe('250')
  })

  it('applies locale grouping to large values', () => {
    expect(formatKcal(2345.2)).toBe((2345).toLocaleString())
  })
})

describe('formatNumber', () => {
  it('trims trailing zeros', () => {
    expect(formatNumber(0.5)).toBe('0.5')
    expect(formatNumber(2)).toBe('2')
    expect(formatNumber(1.1)).toBe('1.1')
  })

  it('limits decimals to the requested maximum', () => {
    expect(formatNumber(1.23456)).toBe('1.23')
    expect(formatNumber(1.23456, 3)).toBe('1.235')
    expect(formatNumber(1.9, 0)).toBe('2')
  })
})

describe('formatGrams', () => {
  it('uses one decimal at most and a g suffix', () => {
    expect(formatGrams(12)).toBe('12 g')
    expect(formatGrams(12.34)).toBe('12.3 g')
  })
})

describe('formatServing', () => {
  it('joins size and unit', () => {
    expect(formatServing(100, 'g')).toBe('100 g')
    expect(formatServing(0.5, 'cup')).toBe('0.5 cup')
  })

  it('does not leave trailing whitespace for an empty unit', () => {
    expect(formatServing(1, '')).toBe('1')
  })
})

describe('formatServings', () => {
  it('pluralises correctly', () => {
    expect(formatServings(1)).toBe('1 serving')
    expect(formatServings(2)).toBe('2 servings')
    expect(formatServings(0.5)).toBe('0.5 servings')
  })
})
