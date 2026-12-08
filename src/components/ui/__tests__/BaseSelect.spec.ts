import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BaseSelect from '@/components/ui/BaseSelect.vue'
import { MEAL_OPTIONS } from '@/constants/meals'

describe('BaseSelect', () => {
  function mountSelect(modelValue = 'lunch') {
    return mount(BaseSelect, { props: { label: 'Meal', options: MEAL_OPTIONS, modelValue } })
  }

  it('links the label to the select', () => {
    const wrapper = mountSelect()
    expect(wrapper.get('label').attributes('for')).toBe(wrapper.get('select').attributes('id'))
  })

  it('renders one option per entry with its label and value', () => {
    const options = mountSelect().findAll('option')
    expect(options.map((o) => o.text())).toEqual(['Breakfast', 'Lunch', 'Dinner', 'Snacks'])
    expect(options.map((o) => o.element.value)).toEqual(['breakfast', 'lunch', 'dinner', 'snack'])
  })

  it('selects the model value', () => {
    expect((mountSelect('dinner').get('select').element as HTMLSelectElement).value).toBe('dinner')
  })

  it('emits the chosen value (v-model)', async () => {
    const wrapper = mountSelect()
    await wrapper.get('select').setValue('snack')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['snack'])
  })
})
