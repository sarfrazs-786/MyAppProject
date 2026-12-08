import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

import AppearanceSection from '@/components/profile/AppearanceSection.vue'
import { useThemeStore } from '@/stores/theme'

beforeEach(() => {
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  setActivePinia(createPinia())
})

describe('AppearanceSection', () => {
  it('shows the current mode and offers all three options', () => {
    const wrapper = mount(AppearanceSection)
    const select = wrapper.get('select')
    expect((select.element as HTMLSelectElement).value).toBe('system')
    expect(wrapper.findAll('option').map((o) => o.text())).toEqual(['System default', 'Light', 'Dark'])
  })

  it('switches the theme when the user picks a mode', async () => {
    const wrapper = mount(AppearanceSection)
    await wrapper.get('select').setValue('dark')
    expect(useThemeStore().mode).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })
})
