import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BaseEmptyState from '@/components/ui/BaseEmptyState.vue'

describe('BaseEmptyState', () => {
  it('always shows the title', () => {
    const wrapper = mount(BaseEmptyState, { props: { title: 'No foods yet' } })
    expect(wrapper.get('.empty__title').text()).toBe('No foods yet')
  })

  it('omits the description and action area when not provided', () => {
    const wrapper = mount(BaseEmptyState, { props: { title: 'Empty' } })
    expect(wrapper.find('.empty__description').exists()).toBe(false)
    expect(wrapper.find('.empty__action').exists()).toBe(false)
  })

  it('shows a description when given', () => {
    const wrapper = mount(BaseEmptyState, { props: { title: 'Empty', description: 'Add one.' } })
    expect(wrapper.get('.empty__description').text()).toBe('Add one.')
  })

  it('renders slot content as the action', () => {
    const wrapper = mount(BaseEmptyState, {
      props: { title: 'Empty' },
      slots: { default: '<button>Add food</button>' },
    })
    expect(wrapper.get('.empty__action button').text()).toBe('Add food')
  })
})
