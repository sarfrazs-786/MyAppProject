import { describe, expect, it } from 'vitest'

import { MIN_PASSWORD_LENGTH } from '@/constants/limits'
import {
  parseNumber,
  validateEmail,
  validateNumberRange,
  validatePassword,
  validateRequiredText,
} from '@/utils/validators'

describe('parseNumber', () => {
  it.each([
    ['42', 42],
    ['  3.5  ', 3.5],
    ['3,5', 3.5],
    ['-2', -2],
    ['0', 0],
  ])('parses %j as %d', (raw, expected) => {
    expect(parseNumber(raw)).toBe(expected)
  })

  it.each(['', '   ', 'abc', '1.2.3', 'NaN', 'Infinity'])('returns null for %j', (raw) => {
    expect(parseNumber(raw)).toBeNull()
  })
})

describe('validateEmail', () => {
  it('accepts well-formed addresses (trimmed)', () => {
    expect(validateEmail('a@b.co')).toBeNull()
    expect(validateEmail('  first.last+tag@example.com ')).toBeNull()
  })

  it('asks for an address when blank', () => {
    expect(validateEmail('')).toBe('Enter your email address.')
    expect(validateEmail('   ')).toBe('Enter your email address.')
  })

  it.each(['plain', 'a@b', '@b.com', 'a@.com ', 'a b@c.com'])('rejects %j', (value) => {
    expect(validateEmail(value)).toBe('Enter a valid email address.')
  })
})

describe('validatePassword', () => {
  it('requires a value', () => {
    expect(validatePassword('')).toBe('Enter a password.')
  })

  it('enforces the minimum length boundary', () => {
    expect(validatePassword('x'.repeat(MIN_PASSWORD_LENGTH - 1))).toBe(
      `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
    )
    expect(validatePassword('x'.repeat(MIN_PASSWORD_LENGTH))).toBeNull()
  })
})

describe('validateRequiredText', () => {
  it('requires non-blank text', () => {
    expect(validateRequiredText('   ', 'Name', 10)).toBe('Name is required.')
  })

  it('enforces the max length on trimmed text', () => {
    expect(validateRequiredText('  abcde  ', 'Name', 5)).toBeNull()
    expect(validateRequiredText('abcdef', 'Name', 5)).toBe('Name must be 5 characters or fewer.')
  })
})

describe('validateNumberRange', () => {
  const opts = { min: 1, max: 10 }

  it('accepts values inside the range, inclusive of both ends', () => {
    expect(validateNumberRange('1', 'Age', opts)).toBeNull()
    expect(validateNumberRange('10', 'Age', opts)).toBeNull()
    expect(validateNumberRange('5,5', 'Age', opts)).toBeNull()
  })

  it('rejects non-numeric input', () => {
    expect(validateNumberRange('abc', 'Age', opts)).toBe('Enter a number for Age.')
    expect(validateNumberRange('', 'Age', opts)).toBe('Enter a number for Age.')
  })

  it('allows blank input when not required, but still rejects garbage', () => {
    expect(validateNumberRange('  ', 'Age', { ...opts, required: false })).toBeNull()
    expect(validateNumberRange('abc', 'Age', { ...opts, required: false })).toBe(
      'Enter a number for Age.',
    )
  })

  it('reports values below the minimum', () => {
    expect(validateNumberRange('0', 'Age', opts)).toBe('Age must be at least 1.')
  })

  it('treats the minimum as exclusive when asked', () => {
    const exclusive = { ...opts, min: 0, minExclusive: true }
    expect(validateNumberRange('0', 'Servings', exclusive)).toBe('Servings must be greater than 0.')
    expect(validateNumberRange('0.1', 'Servings', exclusive)).toBeNull()
  })

  it('reports values above the maximum', () => {
    expect(validateNumberRange('11', 'Age', opts)).toBe('Age must be 10 or less.')
  })
})
