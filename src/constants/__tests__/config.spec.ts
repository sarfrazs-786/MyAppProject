import { describe, expect, it } from 'vitest'

import {
  ACTIVITY_LEVELS,
  DEFAULT_WEEKLY_CHANGE_LB,
  MAX_WEEKLY_CHANGE_LB,
  MIN_SAFE_CALORIES,
  MIN_WEEKLY_CHANGE_LB,
  WEEKLY_CHANGE_STEP_LB,
} from '@/constants/body'
import {
  DEFAULT_CALORIE_GOAL,
  MAX_CALORIE_GOAL,
  MIN_CALORIE_GOAL,
  NEAR_GOAL_RATIO,
} from '@/constants/limits'
import { ROUTES } from '@/constants/routes'

// These guard the invariants other code silently relies on.
describe('limits and body constants', () => {
  it('keeps the default goal inside the allowed range', () => {
    expect(DEFAULT_CALORIE_GOAL).toBeGreaterThanOrEqual(MIN_CALORIE_GOAL)
    expect(DEFAULT_CALORIE_GOAL).toBeLessThanOrEqual(MAX_CALORIE_GOAL)
  })

  it('keeps the safe-minimum calories inside the allowed goal range', () => {
    for (const value of Object.values(MIN_SAFE_CALORIES)) {
      expect(value).toBeGreaterThanOrEqual(MIN_CALORIE_GOAL)
      expect(value).toBeLessThan(MAX_CALORIE_GOAL)
    }
  })

  it('uses a near-goal ratio strictly between 0 and 1', () => {
    expect(NEAR_GOAL_RATIO).toBeGreaterThan(0)
    expect(NEAR_GOAL_RATIO).toBeLessThan(1)
  })

  it('has strictly increasing activity factors with unique values', () => {
    const factors = ACTIVITY_LEVELS.map((a) => a.factor)
    expect([...factors].sort((a, b) => a - b)).toEqual(factors)
    expect(new Set(ACTIVITY_LEVELS.map((a) => a.value)).size).toBe(ACTIVITY_LEVELS.length)
  })

  it('has a default weekly change that is selectable on the slider', () => {
    expect(DEFAULT_WEEKLY_CHANGE_LB).toBeGreaterThanOrEqual(MIN_WEEKLY_CHANGE_LB)
    expect(DEFAULT_WEEKLY_CHANGE_LB).toBeLessThanOrEqual(MAX_WEEKLY_CHANGE_LB)
    const steps = (DEFAULT_WEEKLY_CHANGE_LB - MIN_WEEKLY_CHANGE_LB) / WEEKLY_CHANGE_STEP_LB
    expect(Number.isInteger(steps)).toBe(true)
  })
})

describe('ROUTES', () => {
  it('has unique route names', () => {
    const names = Object.values(ROUTES)
    expect(new Set(names).size).toBe(names.length)
  })
})
