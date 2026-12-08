import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BaseToast from '@/components/ui/BaseToast.vue'

describe('BaseToast', () => {
  it('shows the message with a kind modifier', () => {
    const wrapper = mount(BaseToast, { props: { message: 'Saved', kind: 'success' } })
    expect(wrapper.get('.toast__message').text()).toBe('Saved')
    expect(wrapper.classes()).toContain('toast--success')
  })

  it('announces errors assertively and everything else politely', () => {
    expect(mount(BaseToast, { props: { message: 'x', kind: 'error' } }).attributes('role')).toBe('alert')
    expect(mount(BaseToast, { props: { message: 'x', kind: 'success' } }).attributes('role')).toBe('status')
    expect(mount(BaseToast, { props: { message: 'x', kind: 'info' } }).attributes('role')).toBe('status')
  })

  it('has no action button without an action label', () => {
    const wrapper = mount(BaseToast, { props: { message: 'x', kind: 'info' } })
    expect(wrapper.find('.toast__action').exists()).toBe(false)
  })

  it('emits "action" from the action button', async () => {
    const wrapper = mount(BaseToast, {
      props: { message: 'Entry removed', kind: 'success', actionLabel: 'Undo' },
    })
    const action = wrapper.get('.toast__action')
    expect(action.text()).toBe('Undo')

    await action.trigger('click')
    expect(wrapper.emitted('action')).toHaveLength(1)
    expect(wrapper.emitted('dismiss')).toBeUndefined()
  })

  it('emits "dismiss" from the labelled close button', async () => {
    const wrapper = mount(BaseToast, { props: { message: 'x', kind: 'info' } })
    await wrapper.get('[aria-label="Dismiss"]').trigger('click')
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })
})
