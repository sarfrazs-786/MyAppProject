import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  addDays,
  formatDateLabel,
  isValidDateKey,
  parseDateKey,
  toDateKey,
  todayKey,
} from '@/utils/date'

describe('toDateKey / parseDateKey', () => {
  it('formats the local calendar day with zero padding', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(toDateKey(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
  })

  it('round-trips through parseDateKey at local midnight', () => {
    const date = parseDateKey('2026-03-09')
    expect(date.getFullYear()).toBe(2026)
    expect(date.getMonth()).toBe(2)
    expect(date.getDate()).toBe(9)
    expect(date.getHours()).toBe(0)
    expect(toDateKey(date)).toBe('2026-03-09')
  })
})

describe('isValidDateKey', () => {
  it.each(['2026-01-01', '2024-02-29', '2026-12-31'])('accepts %s', (key) => {
    expect(isValidDateKey(key)).toBe(true)
  })

  it.each([
    ['wrong shape', '2026-1-1'],
    ['not a date', 'hello'],
    ['impossible month', '2026-13-01'],
    ['impossible day', '2026-02-30'],
    ['non-leap Feb 29', '2026-02-29'],
    ['empty string', ''],
  ])('rejects %s', (_label, key) => {
    expect(isValidDateKey(key)).toBe(false)
  })

  it.each([null, undefined, 20260101, {}])('rejects non-string %j', (value) => {
    expect(isValidDateKey(value)).toBe(false)
  })
})

describe('addDays', () => {
  it('moves forward and backward', () => {
    expect(addDays('2026-06-15', 1)).toBe('2026-06-16')
    expect(addDays('2026-06-15', -1)).toBe('2026-06-14')
    expect(addDays('2026-06-15', 0)).toBe('2026-06-15')
  })

  it('crosses month and year boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('handles leap years', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29')
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01')
  })

  it('handles large offsets', () => {
    expect(addDays('2026-01-01', 365)).toBe('2027-01-01')
  })
})

describe('todayKey / formatDateLabel', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 4, 12, 0))
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('todayKey reflects the (faked) local date', () => {
    expect(todayKey()).toBe('2026-12-04')
  })

  it('labels today, yesterday and tomorrow', () => {
    expect(formatDateLabel('2026-12-04')).toBe('Today')
    expect(formatDateLabel('2026-12-03')).toBe('Yesterday')
    expect(formatDateLabel('2026-12-05')).toBe('Tomorrow')
  })

  it('uses a short weekday/day/month label for other days', () => {
    // Order of parts is locale-dependent, so assert the parts instead.
    const label = formatDateLabel('2026-11-26')
    expect(label).toContain('Thu')
    expect(label).toContain('26')
    expect(label).toContain('Nov')
  })

  it('rolls "Today" over at midnight', () => {
    vi.setSystemTime(new Date(2026, 11, 5, 0, 1))
    expect(formatDateLabel('2026-12-04')).toBe('Yesterday')
    expect(formatDateLabel('2026-12-05')).toBe('Today')
  })
})
