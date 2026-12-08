import { describe, expect, it } from 'vitest'

import { defaultMealForNow, isMealType, MEAL_OPTIONS, mealLabel, MEALS } from '@/constants/meals'

function at(hour: number, minute = 0): Date {
  return new Date(2026, 0, 1, hour, minute)
}

describe('meals', () => {
  it('lists the four meals in day order', () => {
    expect(MEALS.map((m) => m.type)).toEqual(['breakfast', 'lunch', 'dinner', 'snack'])
  })

  it('builds select options from the meal list', () => {
    expect(MEAL_OPTIONS).toEqual([
      { value: 'breakfast', label: 'Breakfast' },
      { value: 'lunch', label: 'Lunch' },
      { value: 'dinner', label: 'Dinner' },
      { value: 'snack', label: 'Snacks' },
    ])
  })

  it('isMealType narrows only valid meal strings', () => {
    expect(isMealType('lunch')).toBe(true)
    expect(isMealType('brunch')).toBe(false)
    expect(isMealType(undefined)).toBe(false)
    expect(isMealType(1)).toBe(false)
  })

  it('mealLabel returns the display label', () => {
    expect(mealLabel('snack')).toBe('Snacks')
    expect(mealLabel('breakfast')).toBe('Breakfast')
  })
})

describe('defaultMealForNow', () => {
  it.each([
    [0, 'breakfast'],
    [10, 'breakfast'],
    [11, 'lunch'],
    [15, 'lunch'],
    [16, 'dinner'],
    [20, 'dinner'],
    [21, 'snack'],
    [23, 'snack'],
  ] as const)('at %d:00 suggests %s', (hour, expected) => {
    expect(defaultMealForNow(at(hour))).toBe(expected)
  })

  it('uses the whole hour, so 10:59 is still breakfast', () => {
    expect(defaultMealForNow(at(10, 59))).toBe('breakfast')
  })

  it('defaults to the current time when called without arguments', () => {
    expect(isMealType(defaultMealForNow())).toBe(true)
  })
})
