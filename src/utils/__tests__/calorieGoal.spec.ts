import { describe, expect, it } from 'vitest'

import { MIN_SAFE_CALORIES } from '@/constants/body'
import { MAX_CALORIE_GOAL } from '@/constants/limits'
import type { ActivityLevel, BodyStats } from '@/types'
import {
  basalCalories,
  describeWeeklyChange,
  estimateDailyGoal,
  maintenanceCalories,
} from '@/utils/calorieGoal'

const MALE: BodyStats = {
  sex: 'male',
  age: 30,
  heightCm: 180,
  weightLb: 180,
  activityLevel: 'moderate',
}

const FEMALE: BodyStats = {
  sex: 'female',
  age: 30,
  heightCm: 165,
  weightLb: 150,
  activityLevel: 'sedentary',
}

describe('basalCalories (Mifflin-St Jeor)', () => {
  it('matches the formula for a male', () => {
    // 10 * 81.647 + 6.25 * 180 - 5 * 30 + 5
    expect(basalCalories(MALE)).toBeCloseTo(1796.47, 1)
  })

  it('matches the formula for a female', () => {
    // 10 * 68.039 + 6.25 * 165 - 5 * 30 - 161
    expect(basalCalories(FEMALE)).toBeCloseTo(1400.64, 1)
  })

  it('differs by 166 kcal between sexes for identical stats', () => {
    expect(basalCalories(MALE) - basalCalories({ ...MALE, sex: 'female' })).toBeCloseTo(166)
  })

  it('rises with weight and falls with age', () => {
    expect(basalCalories({ ...MALE, weightLb: 200 })).toBeGreaterThan(basalCalories(MALE))
    expect(basalCalories({ ...MALE, age: 50 })).toBeLessThan(basalCalories(MALE))
  })
})

describe('maintenanceCalories', () => {
  it('scales BMR by the activity factor and rounds', () => {
    expect(maintenanceCalories(MALE)).toBe(Math.round(basalCalories(MALE) * 1.55))
    expect(maintenanceCalories(FEMALE)).toBe(Math.round(basalCalories(FEMALE) * 1.2))
  })

  it('increases with each activity level', () => {
    const levels: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active']
    const values = levels.map((activityLevel) => maintenanceCalories({ ...MALE, activityLevel }))
    expect([...values].sort((a, b) => a - b)).toEqual(values)
    expect(new Set(values).size).toBe(levels.length)
  })

  it('falls back to the sedentary factor for an unknown level', () => {
    const unknown = { ...MALE, activityLevel: 'nope' as ActivityLevel }
    expect(maintenanceCalories(unknown)).toBe(Math.round(basalCalories(MALE) * 1.2))
  })
})

describe('estimateDailyGoal', () => {
  it('equals maintenance when the weekly change is zero', () => {
    expect(estimateDailyGoal(MALE, 0)).toEqual({
      calories: maintenanceCalories(MALE),
      isRaisedToMinimum: false,
    })
  })

  it('subtracts 500 kcal/day to lose 1 lb per week', () => {
    expect(estimateDailyGoal(MALE, -1).calories).toBe(maintenanceCalories(MALE) - 500)
  })

  it('adds 250 kcal/day to gain 0.5 lb per week', () => {
    expect(estimateDailyGoal(MALE, 0.5).calories).toBe(maintenanceCalories(MALE) + 250)
  })

  it('raises an unsafe plan to the minimum and flags it', () => {
    // Female maintenance is ~1681; losing 2 lb/week would be ~681.
    const estimate = estimateDailyGoal(FEMALE, -2)
    expect(estimate).toEqual({ calories: MIN_SAFE_CALORIES.female, isRaisedToMinimum: true })
  })

  it('uses a higher floor for males', () => {
    const small: BodyStats = { ...MALE, weightLb: 110, heightCm: 150, age: 60, activityLevel: 'sedentary' }
    const estimate = estimateDailyGoal(small, -2)
    expect(estimate.calories).toBe(MIN_SAFE_CALORIES.male)
    expect(estimate.isRaisedToMinimum).toBe(true)
  })

  it('does not flag a plan that lands exactly on the minimum', () => {
    const maintenance = maintenanceCalories(FEMALE)
    // Pick a weekly change that gives exactly the floor: (floor - maintenance) * 7 / 3500
    const weekly = ((MIN_SAFE_CALORIES.female - maintenance) * 7) / 3500
    const estimate = estimateDailyGoal(FEMALE, weekly)
    expect(estimate.calories).toBe(MIN_SAFE_CALORIES.female)
    expect(estimate.isRaisedToMinimum).toBe(false)
  })

  it('never exceeds the maximum calorie goal', () => {
    const huge: BodyStats = {
      sex: 'male',
      age: 20,
      heightCm: 250,
      weightLb: 700,
      activityLevel: 'active',
    }
    expect(estimateDailyGoal(huge, 2).calories).toBeLessThanOrEqual(MAX_CALORIE_GOAL)
  })
})

describe('describeWeeklyChange', () => {
  it('describes maintain / lose / gain', () => {
    expect(describeWeeklyChange(0)).toBe('Maintain weight')
    expect(describeWeeklyChange(-1)).toBe('Lose 1 lb per week')
    expect(describeWeeklyChange(-0.5)).toBe('Lose 0.5 lb per week')
    expect(describeWeeklyChange(1.5)).toBe('Gain 1.5 lb per week')
  })
})
