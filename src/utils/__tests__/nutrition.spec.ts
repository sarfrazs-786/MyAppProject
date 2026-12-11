import { describe, expect, it } from 'vitest'

import { NEAR_GOAL_RATIO } from '@/constants/limits'
import type { Entry, Food } from '@/types'
import {
  caloriesFromMacros,
  entryToLoggable,
  foodToLoggable,
  goalStatus,
  remainingCalories,
  scaleNutrition,
  sumEntries,
} from '@/utils/nutrition'

const NOW = new Date(2026, 0, 1)

function makeEntry(overrides: Partial<Entry> = {}): Entry {
  return {
    id: 'e1',
    date: '2026-01-01',
    meal: 'lunch',
    foodName: 'Rice',
    servingSize: 100,
    servingUnit: 'g',
    servings: 1,
    calories: 130,
    totalCalories: 130,
    createdAt: NOW,
    ...overrides,
  }
}

function makeFood(overrides: Partial<Food> = {}): Food {
  return {
    id: 'f1',
    name: 'Rice',
    nameLower: 'rice',
    servingSize: 100,
    servingUnit: 'g',
    calories: 130,
    protein: 2.7,
    carbs: 28,
    fat: 0.3,
    useCount: 0,
    lastUsedAt: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  }
}

describe('scaleNutrition', () => {
  it('multiplies every value by the number of servings', () => {
    expect(scaleNutrition({ calories: 100, protein: 10, carbs: 20, fat: 5 }, 1.5)).toEqual({
      calories: 150,
      protein: 15,
      carbs: 30,
      fat: 7.5,
    })
  })

  it('keeps unknown macros undefined instead of turning them into 0', () => {
    const scaled = scaleNutrition({ calories: 100 }, 2)
    expect(scaled.calories).toBe(200)
    expect(scaled.protein).toBeUndefined()
    expect(scaled.carbs).toBeUndefined()
    expect(scaled.fat).toBeUndefined()
  })

  it('keeps a known zero as zero', () => {
    expect(scaleNutrition({ calories: 0, fat: 0 }, 3)).toMatchObject({ calories: 0, fat: 0 })
  })
})

describe('sumEntries', () => {
  it('returns zero totals for no entries', () => {
    expect(sumEntries([])).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 })
  })

  it('adds up totals and treats missing macros as 0', () => {
    const totals = sumEntries([
      makeEntry({ totalCalories: 200, totalProtein: 10, totalCarbs: 20, totalFat: 5 }),
      makeEntry({ id: 'e2', totalCalories: 50 }),
    ])
    expect(totals).toEqual({ calories: 250, protein: 10, carbs: 20, fat: 5 })
  })

  it('uses the stored totals, not per-serving values', () => {
    const totals = sumEntries([makeEntry({ calories: 100, servings: 3, totalCalories: 300 })])
    expect(totals.calories).toBe(300)
  })
})

describe('remainingCalories', () => {
  it('is goal minus consumed, negative when over', () => {
    expect(remainingCalories(2000, 500)).toBe(1500)
    expect(remainingCalories(2000, 2300)).toBe(-300)
  })
})

describe('goalStatus', () => {
  it('is ok well below the goal', () => {
    expect(goalStatus(2000, 0)).toBe('ok')
    expect(goalStatus(2000, 1000)).toBe('ok')
  })

  it('becomes near at the configured ratio (inclusive)', () => {
    const threshold = 2000 * NEAR_GOAL_RATIO
    expect(goalStatus(2000, threshold - 1)).toBe('ok')
    expect(goalStatus(2000, threshold)).toBe('near')
  })

  it('stays near exactly at the goal and is over only above it', () => {
    expect(goalStatus(2000, 2000)).toBe('near')
    expect(goalStatus(2000, 2001)).toBe('over')
  })

  it('does not divide by zero for a zero goal', () => {
    expect(goalStatus(0, 0)).toBe('ok')
    expect(goalStatus(0, 1)).toBe('over')
  })
})

describe('foodToLoggable / entryToLoggable', () => {
  it('copies only the loggable fields from a food', () => {
    expect(foodToLoggable(makeFood())).toEqual({
      name: 'Rice',
      servingSize: 100,
      servingUnit: 'g',
      calories: 130,
      protein: 2.7,
      carbs: 28,
      fat: 0.3,
    })
  })

  it('maps an entry snapshot back to a loggable (foodName -> name)', () => {
    const loggable = entryToLoggable(
      makeEntry({ foodName: 'Oats', servingSize: 40, servingUnit: 'g', calories: 150, protein: 5 }),
    )
    expect(loggable).toMatchObject({
      name: 'Oats',
      servingSize: 40,
      servingUnit: 'g',
      calories: 150,
      protein: 5,
    })
    expect(loggable).not.toHaveProperty('foodName')
    expect(loggable).not.toHaveProperty('totalCalories')
  })
})

describe('caloriesFromMacros', () => {
  it('uses 4/4/9 kcal per gram and rounds', () => {
    expect(caloriesFromMacros({ protein: 10, carbs: 20, fat: 5 })).toBe(165)
    expect(caloriesFromMacros({ protein: 1.3, carbs: 0, fat: 0.3 })).toBe(8)
  })

  it('treats missing macros as zero when at least one is given', () => {
    expect(caloriesFromMacros({ fat: 10 })).toBe(90)
  })

  it('returns null when no macros are given', () => {
    expect(caloriesFromMacros({})).toBeNull()
  })
})
