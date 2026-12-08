import { ref } from 'vue'
import { defineStore } from 'pinia'

import { DEFAULT_THEME_MODE, THEME_STORAGE_KEY } from '@/constants/theme'
import type { ThemeMode } from '@/types'
import { isThemeMode, themeAttribute } from '@/utils/theme'

function readStoredMode(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemeMode(stored) ? stored : DEFAULT_THEME_MODE
  } catch {
    // Storage can be blocked (private mode); fall back to following the system.
    return DEFAULT_THEME_MODE
  }
}

function applyMode(mode: ThemeMode): void {
  const attribute = themeAttribute(mode)
  const root = document.documentElement
  if (attribute) root.setAttribute('data-theme', attribute)
  else root.removeAttribute('data-theme')
}

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>(readStoredMode())

  function init(): void {
    applyMode(mode.value)
  }

  function setMode(next: ThemeMode): void {
    mode.value = next
    applyMode(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // The choice still applies for this session even if it cannot be saved.
    }
  }

  return { mode, init, setMode }
})
