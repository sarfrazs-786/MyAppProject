import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'

import BaseStepper from '@/components/ui/BaseStepper.vue'

/** Mounts the stepper with a real v-model so emitted values flow back in. */
function mountStepper(initial: number, props: Record<string, unknown> = {}) {
  const value = ref(initial)
  const Host = defineComponent({
    setup: () => () =>
      h(BaseStepper, {
        label: 'Servings',
        modelValue: value.value,
        'onUpdate:modelValue': (v: number) => {
          value.value = v
        },
        ...props,
      }),
  })
  const wrapper = mount(Host)
  const input = () => wrapper.get('input').element as HTMLInputElement
  const increase = () => wrapper.get('[aria-label="Increase"]').trigger('click')
  const decrease = () => wrapper.get('[aria-label="Decrease"]').trigger('click')
  return { wrapper, value, input, increase, decrease }
}

describe('BaseStepper', () => {
  it('labels the input and shows the formatted value', () => {
    const { wrapper, input } = mountStepper(1.5)
    expect(wrapper.get('label').attributes('for')).toBe(wrapper.get('input').attributes('id'))
    expect(wrapper.get('label').text()).toBe('Servings')
    expect(input().value).toBe('1.5')
  })

  describe('buttons', () => {
    it('increase adds the step (default 0.5)', async () => {
      const { value, input, increase } = mountStepper(1)
      await increase()
      expect(value.value).toBe(1.5)
      expect(input().value).toBe('1.5')
    })

    it('decrease subtracts the step', async () => {
      const { value, decrease } = mountStepper(2)
      await decrease()
      expect(value.value).toBe(1.5)
    })

    it('honours a custom step', async () => {
      const { value, increase } = mountStepper(1, { step: 0.25 })
      await increase()
      expect(value.value).toBe(1.25)
    })

    it('clamps at the minimum (default 0.25)', async () => {
      const { value, decrease } = mountStepper(0.5)
      await decrease()
      expect(value.value).toBe(0.25)
      await decrease()
      expect(value.value).toBe(0.25)
    })

    it('clamps at the maximum', async () => {
      const { value, increase } = mountStepper(9.8, { max: 10 })
      await increase()
      expect(value.value).toBe(10)
    })

    it('avoids floating point drift', async () => {
      const { value, increase } = mountStepper(0.1, { step: 0.1, min: 0 })
      await increase()
      await increase()
      expect(value.value).toBe(0.3)
    })

    it('recovers from an invalid (NaN) value by starting at the minimum', async () => {
      const { value, increase } = mountStepper(Number.NaN, { min: 1, step: 1 })
      await increase()
      expect(value.value).toBe(2)
    })
  })

  describe('typing', () => {
    it('emits the parsed number', async () => {
      const { wrapper, value } = mountStepper(1)
      await wrapper.get('input').setValue('2.5')
      expect(value.value).toBe(2.5)
    })

    it('accepts a decimal comma', async () => {
      const { wrapper, value } = mountStepper(1)
      await wrapper.get('input').setValue('2,5')
      expect(value.value).toBe(2.5)
    })

    it('emits NaN for invalid text but keeps what the user typed', async () => {
      const { wrapper, value, input } = mountStepper(1)
      await wrapper.get('input').setValue('abc')
      expect(Number.isNaN(value.value)).toBe(true)
      expect(input().value).toBe('abc')
    })

    it('does not rewrite the text mid-typing (e.g. "2." stays "2.")', async () => {
      const { wrapper, input } = mountStepper(1)
      await wrapper.get('input').setValue('2.')
      expect(input().value).toBe('2.')
    })
  })

  it('syncs the text when the value changes from outside', async () => {
    const value = ref(1)
    const Host = defineComponent({
      setup: () => () =>
        h(BaseStepper, { label: 'Servings', modelValue: value.value, 'onUpdate:modelValue': () => {} }),
    })
    const wrapper = mount(Host)

    value.value = 3
    await wrapper.vm.$nextTick()
    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('3')
  })

  describe('error state', () => {
    it('shows the message and marks the input invalid', () => {
      const { wrapper } = mountStepper(1, { error: 'Too many servings.' })
      expect(wrapper.get('.stepper__error').text()).toBe('Too many servings.')
      expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
      expect(wrapper.get('.stepper__row').classes()).toContain('stepper__row--error')
    })

    it('shows nothing when there is no error', () => {
      const { wrapper } = mountStepper(1)
      expect(wrapper.find('.stepper__error').exists()).toBe(false)
      expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
    })
  })
})
