import {
  ACTIVITY_LEVELS,
  KCAL_PER_LB,
  LB_PER_KG,
  MIN_SAFE_CALORIES,
} from '@/constants/body'
import { MAX_CALORIE_GOAL } from '@/constants/limits'
import type { BodyStats } from '@/types'

/** Resting energy use, Mifflin-St Jeor equation. */
export function basalCalories(stats: BodyStats): number {
  const weightKg = stats.weightLb / LB_PER_KG
  const base = 10 * weightKg + 6.25 * stats.heightCm - 5 * stats.age
  return base + (stats.sex === 'male' ? 5 : -161)
}

/** Calories per day that keep weight steady at this activity level. */
export function maintenanceCalories(stats: BodyStats): number {
  const factor = ACTIVITY_LEVELS.find((a) => a.value === stats.activityLevel)?.factor ?? 1.2
  return Math.round(basalCalories(stats) * factor)
}

export interface GoalEstimate {
  calories: number
  /** True when the plan was raised to the minimum safe intake. */
  isRaisedToMinimum: boolean
}

export function estimateDailyGoal(stats: BodyStats, weeklyChangeLb: number): GoalEstimate {
  const target = maintenanceCalories(stats) + (weeklyChangeLb * KCAL_PER_LB) / 7
  const minimum = MIN_SAFE_CALORIES[stats.sex]
  const rounded = Math.round(target)
  return {
    calories: Math.min(Math.max(rounded, minimum), MAX_CALORIE_GOAL),
    isRaisedToMinimum: rounded < minimum,
  }
}

export function describeWeeklyChange(weeklyChangeLb: number): string {
  if (weeklyChangeLb === 0) return 'Maintain weight'
  const amount = Math.abs(weeklyChangeLb)
  return `${weeklyChangeLb < 0 ? 'Lose' : 'Gain'} ${amount} lb per week`
}
