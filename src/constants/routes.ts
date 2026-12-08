export const ROUTES = {
  LOGIN: 'login',
  SIGNUP: 'signup',
  FORGOT_PASSWORD: 'forgot-password',
  ONBOARDING: 'onboarding',
  DIARY: 'diary',
  HISTORY: 'history',
  FOODS: 'foods',
  PROFILE: 'profile',
  ADD_FOOD: 'add-food',
  FOOD_NEW: 'food-new',
  FOOD_EDIT: 'food-edit',
} as const

export type RouteName = (typeof ROUTES)[keyof typeof ROUTES]
