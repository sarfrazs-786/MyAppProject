import type { ThemeMode } from '@/types'

export const THEME_STORAGE_KEY = 'theme-mode'

export const DEFAULT_THEME_MODE: ThemeMode = 'system'

export const THEME_OPTIONS: readonly { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'System default' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]
