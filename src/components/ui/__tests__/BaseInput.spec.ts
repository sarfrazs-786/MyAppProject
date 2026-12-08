import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BaseInput from '@/components/ui/BaseInput.vue'

function mountInput(props: Record<string, unknown> = {}) {
  return mount(BaseInput, { props: { label: 'Email', modelValue: '', ...props } })
}

describe('BaseInput', () => {
  it('associates the label with the input', () => {
    const wrapper = mountInput()
    const input = wrapper.get('input')
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
    expect(wrapper.get('label').text()).toBe('Email')
  })

  it('reflects the model value and emits updates on input (v-model)', async () => {
    const wrapper = mountInput({ modelValue: 'start' })
    const input = wrapper.get('input')
    expect((input.element as HTMLInputElement).value).toBe('start')

    await input.setValue('changed')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['changed'])
  })

  it('defaults to a text input', () => {
    expect(mountInput().get('input').attributes('type')).toBe('text')
    expect(mountInput({ type: 'password' }).get('input').attributes('type')).toBe('password')
  })

  it('forwards native attributes', () => {
    const input = mountInput({
      placeholder: 'you@example.com',
      autocomplete: 'email',
      inputmode: 'email',
      maxlength: 50,
      disabled: true,
    }).get('input')
    expect(input.attributes('placeholder')).toBe('you@example.com')
    expect(input.attributes('autocomplete')).toBe('email')
    expect(input.attributes('inputmode')).toBe('email')
    expect(input.attributes('maxlength')).toBe('50')
    expect(input.attributes('disabled')).toBeDefined()
  })

  it('renders an optional suffix', () => {
    expect(mountInput({ suffix: 'kg' }).get('.field__suffix').text()).toBe('kg')
    expect(mountInput().find('.field__suffix').exists()).toBe(false)
  })

  describe('messages and accessibility', () => {
    it('has no message region or aria attributes when valid', () => {
      const wrapper = mountInput()
      expect(wrapper.find('.field__msg').exists()).toBe(false)
      expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
      expect(wrapper.get('input').attributes('aria-describedby')).toBeUndefined()
    })

    it('shows a hint and links it with aria-describedby', () => {
      const wrapper = mountInput({ hint: 'We never share it.' })
      const msg = wrapper.get('.field__msg')
      expect(msg.text()).toBe('We never share it.')
      expect(msg.classes()).not.toContain('field__msg--error')
      expect(wrapper.get('input').attributes('aria-describedby')).toBe(msg.attributes('id'))
      expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
    })

    it('shows an error, marks the input invalid and styles the control', () => {
      const wrapper = mountInput({ error: 'Enter a valid email address.' })
      const msg = wrapper.get('.field__msg')
      expect(msg.text()).toBe('Enter a valid email address.')
      expect(msg.classes()).toContain('field__msg--error')
      expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
      expect(wrapper.get('.field__control').classes()).toContain('field__control--error')
    })

    it('prefers the error over the hint', () => {
      const wrapper = mountInput({ error: 'Bad', hint: 'Helpful' })
      expect(wrapper.get('.field__msg').text()).toBe('Bad')
    })

    it('ignores a null error', () => {
      const wrapper = mountInput({ error: null })
      expect(wrapper.find('.field__msg').exists()).toBe(false)
    })
  })
})
