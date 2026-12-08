import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { THEME_STORAGE_KEY } from '@/constants/theme'
import { useThemeStore } from '@/stores/theme'

const root = document.documentElement

beforeEach(() => {
  localStorage.clear()
  root.removeAttribute('data-theme')
  setActivePinia(createPinia())
})

describe('theme store', () => {
  it('defaults to system and sets no data-theme attribute', () => {
    const store = useThemeStore()
    store.init()
    expect(store.mode).toBe('system')
    expect(root.hasAttribute('data-theme')).toBe(false)
  })

  it('restores a saved mode on init', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    const store = useThemeStore()
    store.init()
    expect(store.mode).toBe('dark')
    expect(root.getAttribute('data-theme')).toBe('dark')
  })

  it('ignores an invalid saved value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'neon')
    expect(useThemeStore().mode).toBe('system')
  })

  it('applies and persists a chosen mode', () => {
    const store = useThemeStore()
    store.setMode('light')
    expect(root.getAttribute('data-theme')).toBe('light')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  it('removes the override when switching back to system', () => {
    const store = useThemeStore()
    store.setMode('dark')
    store.setMode('system')
    expect(root.hasAttribute('data-theme')).toBe(false)
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system')
  })

  it('still applies the mode when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const store = useThemeStore()
    expect(() => store.setMode('dark')).not.toThrow()
    expect(root.getAttribute('data-theme')).toBe('dark')
  })
})
