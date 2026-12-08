import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BaseButton from '@/components/ui/BaseButton.vue'

describe('BaseButton', () => {
  it('renders slot content as a native button', () => {
    const wrapper = mount(BaseButton, { slots: { default: 'Save' } })
    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.text()).toBe('Save')
  })

  it('defaults to the primary variant and type="button" (so it never submits a form by accident)', () => {
    const wrapper = mount(BaseButton)
    expect(wrapper.classes()).toContain('btn--primary')
    expect(wrapper.attributes('type')).toBe('button')
  })

  it.each(['primary', 'secondary', 'ghost', 'danger'] as const)('applies the %s variant class', (variant) => {
    expect(mount(BaseButton, { props: { variant } }).classes()).toContain(`btn--${variant}`)
  })

  it('supports type="submit"', () => {
    expect(mount(BaseButton, { props: { type: 'submit' } }).attributes('type')).toBe('submit')
  })

  it('applies the block modifier', () => {
    expect(mount(BaseButton, { props: { block: true } }).classes()).toContain('btn--block')
    expect(mount(BaseButton).classes()).not.toContain('btn--block')
  })

  it('is disabled via the disabled prop', () => {
    expect(mount(BaseButton, { props: { disabled: true } }).attributes('disabled')).toBeDefined()
  })

  describe('loading', () => {
    it('disables the button, shows a spinner and sets aria-busy', () => {
      const wrapper = mount(BaseButton, { props: { loading: true }, slots: { default: 'Save' } })
      expect(wrapper.attributes('disabled')).toBeDefined()
      expect(wrapper.attributes('aria-busy')).toBe('true')
      expect(wrapper.find('.btn__spinner').exists()).toBe(true)
      expect(wrapper.text()).toBe('Save')
    })

    it('has no spinner or aria-busy otherwise', () => {
      const wrapper = mount(BaseButton)
      expect(wrapper.find('.btn__spinner').exists()).toBe(false)
      expect(wrapper.attributes('aria-busy')).toBeUndefined()
    })

    it('does not emit click while disabled', async () => {
      const wrapper = mount(BaseButton, { props: { loading: true } })
      await wrapper.trigger('click')
      expect(wrapper.emitted('click')).toBeUndefined()
    })
  })

  it('passes click listeners through to the button', async () => {
    let clicks = 0
    const wrapper = mount(BaseButton, { attrs: { onClick: () => clicks++ } })
    await wrapper.trigger('click')
    expect(clicks).toBe(1)
  })
})
