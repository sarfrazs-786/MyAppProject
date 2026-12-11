import type { ActivityLevel, Sex } from '@/types'

export const SEX_OPTIONS: readonly { value: Sex; label: string }[] = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
]

/** Multipliers applied to resting energy use (BMR) to estimate maintenance calories. */
export const ACTIVITY_LEVELS: readonly {
  value: ActivityLevel
  label: string
  shortLabel: string
  factor: number
}[] = [
  { value: 'sedentary', label: 'Sedentary (little or no exercise)', shortLabel: 'Sedentary', factor: 1.2 },
  { value: 'light', label: 'Lightly active (1-3 days/week)', shortLabel: 'Lightly active', factor: 1.375 },
  { value: 'moderate', label: 'Moderately active (3-5 days/week)', shortLabel: 'Moderately active', factor: 1.55 },
  { value: 'active', label: 'Very active (6-7 days/week)', shortLabel: 'Very active', factor: 1.725 },
]

/** Name without the day counts, for compact displays. */
export function activityShortLabel(level: ActivityLevel): string {
  return ACTIVITY_LEVELS.find((a) => a.value === level)?.shortLabel ?? level
}

export const MIN_AGE = 13
export const MAX_AGE = 100
export const MIN_HEIGHT_CM = 100
export const MAX_HEIGHT_CM = 250
export const MIN_HEIGHT_FEET = 3
export const MAX_HEIGHT_FEET = 8
export const MIN_WEIGHT_LB = 66
export const MAX_WEIGHT_LB = 700

export const MIN_WEEKLY_CHANGE_LB = -2
export const MAX_WEEKLY_CHANGE_LB = 2
export const WEEKLY_CHANGE_STEP_LB = 0.5
export const DEFAULT_WEEKLY_CHANGE_LB = -1

/** Energy in one pound of body weight; the usual rule of thumb. */
export const KCAL_PER_LB = 3500
export const LB_PER_KG = 2.20462

/** Lowest daily goal suggested without medical supervision. */
export const MIN_SAFE_CALORIES: Readonly<Record<Sex, number>> = { female: 1200, male: 1500 }

