import type { ThemeMode } from '@/types'

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark'
}

/** Value for the `data-theme` attribute; null means "no override, follow the system". */
export function themeAttribute(mode: ThemeMode): 'light' | 'dark' | null {
  return mode === 'system' ? null : mode
}
