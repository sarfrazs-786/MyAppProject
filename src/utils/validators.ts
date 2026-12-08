import { MIN_PASSWORD_LENGTH } from '@/constants/limits'

/** Each validator returns an error message, or `null` when the value is valid. */
export type Validation = string | null

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Parses user-typed numbers; accepts a decimal comma. Empty or invalid -> `null`. */
export function parseNumber(raw: string): number | null {
  const text = raw.trim().replace(',', '.')
  if (text === '') return null
  const n = Number(text)
  return Number.isFinite(n) ? n : null
}

export function validateEmail(value: string): Validation {
  if (!value.trim()) return 'Enter your email address.'
  return EMAIL_PATTERN.test(value.trim()) ? null : 'Enter a valid email address.'
}

export function validatePassword(value: string): Validation {
  if (!value) return 'Enter a password.'
  return value.length >= MIN_PASSWORD_LENGTH
    ? null
    : `Use at least ${MIN_PASSWORD_LENGTH} characters.`
}

export function validateRequiredText(value: string, label: string, maxLength: number): Validation {
  const text = value.trim()
  if (!text) return `${label} is required.`
  return text.length <= maxLength ? null : `${label} must be ${maxLength} characters or fewer.`
}

export function validateNumberRange(
  raw: string,
  label: string,
  { min, max, minExclusive = false, required = true }: {
    min: number
    max: number
    minExclusive?: boolean
    required?: boolean
  },
): Validation {
  const n = parseNumber(raw)
  if (n === null) return raw.trim() === '' && !required ? null : `Enter a number for ${label}.`
  if (minExclusive ? n <= min : n < min) {
    return minExclusive ? `${label} must be greater than ${min}.` : `${label} must be at least ${min}.`
  }
  if (n > max) return `${label} must be ${max} or less.`
  return null
}
