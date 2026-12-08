export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

/** Nutrition values for exactly one serving of something. */
export interface NutritionPerServing {
  calories: number
  protein?: number
  carbs?: number
  fat?: number
}

/** Calories and macros summed over many servings/entries. */
export interface NutritionTotals {
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface AuthUser {
  uid: string
  email: string
  displayName: string
  emailVerified: boolean
  /** True when the account can sign in with a password (vs. Google only). */
  hasPassword: boolean
}

export type Sex = 'female' | 'male'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active'

/** Inputs for the calorie-goal estimate. */
export interface BodyStats {
  sex: Sex
  age: number
  heightCm: number
  weightLb: number
  activityLevel: ActivityLevel
}

export interface UserProfile {
  displayName: string
  email: string
  calorieGoal: number
  onboarded: boolean
  body?: BodyStats
  /** Target change in lb per week; negative = lose, positive = gain. */
  weeklyChangeLb?: number
}

export type ProfilePatch = Partial<
  Pick<UserProfile, 'displayName' | 'calorieGoal' | 'onboarded' | 'body' | 'weeklyChangeLb'>
>

export interface Food extends NutritionPerServing {
  id: string
  name: string
  nameLower: string
  brand?: string
  servingSize: number
  servingUnit: string
  notes?: string
  useCount: number
  lastUsedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

/** What the user edits in the food form. */
export interface FoodInput extends NutritionPerServing {
  name: string
  brand?: string
  servingSize: number
  servingUnit: string
  notes?: string
}

export interface Entry extends NutritionPerServing {
  id: string
  /** Local calendar day, `YYYY-MM-DD`. */
  date: string
  meal: MealType
  /** May point to a food that has since been deleted. */
  foodId?: string
  foodName: string
  servingSize: number
  servingUnit: string
  servings: number
  /** Per-serving values are in the NutritionPerServing fields (snapshot at log time). */
  totalCalories: number
  totalProtein?: number
  totalCarbs?: number
  totalFat?: number
  createdAt: Date
}

/** Anything that can be shown in the "log this food" sheet. */
export interface Loggable extends NutritionPerServing {
  name: string
  servingSize: number
  servingUnit: string
}

export interface LogInput {
  servings: number
  meal: MealType
  date: string
}

/** User's appearance preference; "system" follows the OS setting. */
export type ThemeMode = 'system' | 'light' | 'dark'
