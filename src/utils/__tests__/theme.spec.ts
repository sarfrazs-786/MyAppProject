import { describe, expect, it } from 'vitest'

import { isThemeMode, themeAttribute } from '@/utils/theme'

describe('isThemeMode', () => {
  it('accepts the three modes', () => {
    expect(['system', 'light', 'dark'].every(isThemeMode)).toBe(true)
  })

  it('rejects anything else', () => {
    expect(isThemeMode('blue')).toBe(false)
    expect(isThemeMode(null)).toBe(false)
    expect(isThemeMode(undefined)).toBe(false)
  })
})

describe('themeAttribute', () => {
  it('returns no override for system', () => {
    expect(themeAttribute('system')).toBeNull()
  })

  it('returns the explicit mode otherwise', () => {
    expect(themeAttribute('light')).toBe('light')
    expect(themeAttribute('dark')).toBe('dark')
  })
})
