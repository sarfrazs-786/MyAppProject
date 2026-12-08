import { describe, expect, it } from 'vitest'

import { friendlyError, isCancelledError } from '@/utils/errors'

const FALLBACK = 'Something went wrong. Please try again.'

describe('friendlyError', () => {
  it('maps known auth codes to friendly text', () => {
    expect(friendlyError({ code: 'auth/email-already-in-use' })).toContain('already exists')
    expect(friendlyError({ code: 'auth/network-request-failed' })).toContain('Network problem')
  })

  it('gives the same message for credential errors so accounts cannot be enumerated', () => {
    const expected = 'Incorrect email or password.'
    expect(friendlyError({ code: 'auth/invalid-credential' })).toBe(expected)
    expect(friendlyError({ code: 'auth/wrong-password' })).toBe(expected)
    expect(friendlyError({ code: 'auth/user-not-found' })).toBe(expected)
  })

  it('strips the firestore/ prefix before looking up the code', () => {
    expect(friendlyError({ code: 'firestore/permission-denied' })).toBe(
      "You don't have permission to do that.",
    )
    expect(friendlyError({ code: 'unavailable' })).toContain('offline')
  })

  it('never leaks raw codes for unknown errors', () => {
    expect(friendlyError({ code: 'auth/some-new-code' })).toBe(FALLBACK)
  })

  it.each([new Error('boom'), 'a string', null, undefined, 42])(
    'falls back for values without a code (%s)',
    (value) => {
      expect(friendlyError(value)).toBe(FALLBACK)
    },
  )
})

describe('isCancelledError', () => {
  it('is true only for the popup-cancel codes', () => {
    expect(isCancelledError({ code: 'auth/popup-closed-by-user' })).toBe(true)
    expect(isCancelledError({ code: 'auth/cancelled-popup-request' })).toBe(true)
  })

  it('is false for other errors and non-objects', () => {
    expect(isCancelledError({ code: 'auth/popup-blocked' })).toBe(false)
    expect(isCancelledError(new Error('x'))).toBe(false)
    expect(isCancelledError(null)).toBe(false)
    expect(isCancelledError('auth/popup-closed-by-user')).toBe(false)
  })
})
