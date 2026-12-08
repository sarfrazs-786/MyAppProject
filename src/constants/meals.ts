import type { MealType } from '@/types'

export interface MealDef {
  type: MealType
  label: string
}

export const MEALS: readonly MealDef[] = [
  { type: 'breakfast', label: 'Breakfast' },
  { type: 'lunch', label: 'Lunch' },
  { type: 'dinner', label: 'Dinner' },
  { type: 'snack', label: 'Snacks' },
]

export const MEAL_OPTIONS = MEALS.map((m) => ({ value: m.type, label: m.label }))

export function isMealType(value: unknown): value is MealType {
  return MEALS.some((m) => m.type === value)
}

export function mealLabel(type: MealType): string {
  return MEALS.find((m) => m.type === type)?.label ?? type
}

/** A sensible default meal for "now", used when none is specified. */
export function defaultMealForNow(now: Date = new Date()): MealType {
  const hour = now.getHours()
  if (hour < 11) return 'breakfast'
  if (hour < 16) return 'lunch'
  if (hour < 21) return 'dinner'
  return 'snack'
}
