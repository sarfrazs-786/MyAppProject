import { Timestamp } from 'firebase/firestore'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  optionalNumber,
  optionalString,
  settleLocally,
  toDate,
  toDateOrNull,
} from '@/services/firestoreHelpers'

// The helpers file imports the initialised Firestore instance; none of the tested functions use it.
vi.mock('@/firebase', () => ({ db: {} }))

describe('toDate / toDateOrNull', () => {
  it('converts a Firestore Timestamp', () => {
    const date = new Date('2026-05-01T10:00:00Z')
    const ts = Timestamp.fromDate(date)
    expect(toDate(ts).getTime()).toBe(date.getTime())
    expect(toDateOrNull(ts)?.getTime()).toBe(date.getTime())
  })

  it('treats a pending server timestamp (null) as "now" for toDate', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-05-01T00:00:00Z'))
    expect(toDate(null).getTime()).toBe(Date.now())
    vi.useRealTimers()
  })

  it('returns null for non-timestamps in toDateOrNull', () => {
    expect(toDateOrNull(null)).toBeNull()
    expect(toDateOrNull(undefined)).toBeNull()
    expect(toDateOrNull('2026-05-01')).toBeNull()
    expect(toDateOrNull(1714521600000)).toBeNull()
  })
})

describe('optionalNumber', () => {
  it('passes numbers through, including 0', () => {
    expect(optionalNumber(12.5)).toBe(12.5)
    expect(optionalNumber(0)).toBe(0)
  })

  it('returns undefined for anything else', () => {
    expect(optionalNumber('12')).toBeUndefined()
    expect(optionalNumber(null)).toBeUndefined()
    expect(optionalNumber(undefined)).toBeUndefined()
  })
})

describe('optionalString', () => {
  it('passes non-empty strings through', () => {
    expect(optionalString('Acme')).toBe('Acme')
  })

  it('treats empty strings and non-strings as missing', () => {
    expect(optionalString('')).toBeUndefined()
    expect(optionalString(5)).toBeUndefined()
    expect(optionalString(null)).toBeUndefined()
  })
})

describe('settleLocally', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('resolves when the write completes quickly', async () => {
    await expect(settleLocally(Promise.resolve('ok'))).resolves.toBeUndefined()
  })

  it('resolves after the wait even if the write never settles (offline)', async () => {
    const never = new Promise<void>(() => {})
    const result = settleLocally(never, 1500)
    let settled = false
    void result.then(() => {
      settled = true
    })

    await vi.advanceTimersByTimeAsync(1499)
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(settled).toBe(true)
  })

  it('rejects when the write fails fast, e.g. permission denied', async () => {
    const failure = { code: 'permission-denied' }
    await expect(settleLocally(Promise.reject(failure))).rejects.toBe(failure)
  })

  it('does not raise an unhandled rejection for a failure after the timeout', async () => {
    let rejectLate: (reason: unknown) => void = () => {}
    const late = new Promise<void>((_, reject) => {
      rejectLate = reject
    })
    const result = settleLocally(late, 100)
    await vi.advanceTimersByTimeAsync(100)
    await expect(result).resolves.toBeUndefined()

    // Would fail the run with an unhandled rejection if the helper had not attached a catch.
    rejectLate(new Error('too late'))
    await vi.advanceTimersByTimeAsync(0)
  })
})
