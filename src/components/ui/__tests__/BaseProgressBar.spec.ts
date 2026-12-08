import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BaseProgressBar from '@/components/ui/BaseProgressBar.vue'

function mountBar(props: { value: number; max: number; status?: 'ok' | 'near' | 'over' }) {
  const wrapper = mount(BaseProgressBar, { props: { label: 'Calories', ...props } })
  const width = () => (wrapper.get('.bar__fill').element as HTMLElement).style.width
  return { wrapper, width }
}

describe('BaseProgressBar', () => {
  it('exposes progressbar semantics', () => {
    const { wrapper } = mountBar({ value: 450.4, max: 1999.6 })
    const bar = wrapper.get('[role="progressbar"]')
    expect(bar.attributes('aria-label')).toBe('Calories')
    expect(bar.attributes('aria-valuemin')).toBe('0')
    expect(bar.attributes('aria-valuenow')).toBe('450')
    expect(bar.attributes('aria-valuemax')).toBe('2000')
  })

  it('fills proportionally', () => {
    expect(mountBar({ value: 500, max: 2000 }).width()).toBe('25%')
    expect(mountBar({ value: 0, max: 2000 }).width()).toBe('0%')
  })

  it('caps the fill at 100% when over the max', () => {
    expect(mountBar({ value: 3000, max: 2000 }).width()).toBe('100%')
  })

  it('never goes below 0%', () => {
    expect(mountBar({ value: -50, max: 2000 }).width()).toBe('0%')
  })

  it('shows 0% (not NaN/Infinity) when max is 0', () => {
    expect(mountBar({ value: 100, max: 0 }).width()).toBe('0%')
  })

  it('defaults to the ok status', () => {
    expect(mountBar({ value: 1, max: 2 }).wrapper.get('.bar__fill').classes()).toContain('bar__fill--ok')
  })

  it.each(['ok', 'near', 'over'] as const)('applies the %s status class', (status) => {
    const { wrapper } = mountBar({ value: 1, max: 2, status })
    expect(wrapper.get('.bar__fill').classes()).toContain(`bar__fill--${status}`)
  })
})
