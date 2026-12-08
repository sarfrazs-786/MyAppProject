import { NEAR_GOAL_RATIO } from '@/constants/limits'
import type {
  Entry,
  Food,
  Loggable,
  NutritionPerServing,
  NutritionTotals,
} from '@/types'

export type GoalStatus = 'ok' | 'near' | 'over'

export interface ScaledNutrition {
  calories: number
  protein?: number
  carbs?: number
  fat?: number
}

function scale(value: number | undefined, servings: number): number | undefined {
  return value === undefined ? undefined : value * servings
}

/** Nutrition for `servings` servings. Optional macros stay undefined if unknown. */
export function scaleNutrition(per: NutritionPerServing, servings: number): ScaledNutrition {
  return {
    calories: per.calories * servings,
    protein: scale(per.protein, servings),
    carbs: scale(per.carbs, servings),
    fat: scale(per.fat, servings),
  }
}

export function sumEntries(entries: readonly Entry[]): NutritionTotals {
  return entries.reduce<NutritionTotals>(
    (sum, e) => ({
      calories: sum.calories + e.totalCalories,
      protein: sum.protein + (e.totalProtein ?? 0),
      carbs: sum.carbs + (e.totalCarbs ?? 0),
      fat: sum.fat + (e.totalFat ?? 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

export function remainingCalories(goal: number, consumed: number): number {
  return goal - consumed
}

export function goalStatus(goal: number, consumed: number): GoalStatus {
  if (consumed > goal) return 'over'
  if (goal > 0 && consumed / goal >= NEAR_GOAL_RATIO) return 'near'
  return 'ok'
}

export function foodToLoggable(food: Food): Loggable {
  return {
    name: food.name,
    servingSize: food.servingSize,
    servingUnit: food.servingUnit,
    calories: food.calories,
    protein: food.protein,
    carbs: food.carbs,
    fat: food.fat,
  }
}

export function entryToLoggable(entry: Entry): Loggable {
  return {
    name: entry.foodName,
    servingSize: entry.servingSize,
    servingUnit: entry.servingUnit,
    calories: entry.calories,
    protein: entry.protein,
    carbs: entry.carbs,
    fat: entry.fat,
  }
}
