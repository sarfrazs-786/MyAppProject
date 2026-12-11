import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import SummaryCard from '@/components/diary/SummaryCard.vue'
import { activityShortLabel } from '@/constants/body'

const totals = { calories: 500, protein: 20, carbs: 60, fat: 10 }

describe('SummaryCard activity level', () => {
  it('shows the activity level the goal was planned for', () => {
    const wrapper = mount(SummaryCard, { props: { goal: 2000, totals, activityLevel: 'light' } })
    const pill = wrapper.get('.stats__activity')
    expect(pill.text()).toBe('Lightly active')
    expect(pill.attributes('aria-label')).toBe('Activity level: Lightly active')
  })

  it('omits it when the profile has no activity level', () => {
    const wrapper = mount(SummaryCard, { props: { goal: 2000, totals } })
    expect(wrapper.find('.stats__activity').exists()).toBe(false)
  })
})

describe('activityShortLabel', () => {
  it('drops the day counts', () => {
    expect(activityShortLabel('sedentary')).toBe('Sedentary')
    expect(activityShortLabel('active')).toBe('Very active')
  })
})
