import type { RouteLocationNormalized, RouteLocationRaw } from 'vue-router'

import { ROUTES } from '@/constants/routes'
import { useAuthStore } from '@/stores/auth'
import { useProfileStore } from '@/stores/profile'

/** Single global guard: auth required / guest only / onboarding first. */
export async function authGuard(to: RouteLocationNormalized): Promise<RouteLocationRaw | true> {
  const auth = useAuthStore()
  await auth.ready

  if (to.meta.requiresAuth && !auth.user) {
    return { name: ROUTES.LOGIN, query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && auth.user) {
    return { name: ROUTES.DIARY }
  }

  if (auth.user) {
    const profileStore = useProfileStore()
    if (!profileStore.profile) {
      try {
        await profileStore.load(auth.user)
      } catch {
        return true
      }
    }
    const onboarded = profileStore.profile?.onboarded ?? true
    // Finished users may revisit onboarding from Profile to recalculate their calorie plan.
    if (!onboarded && to.name !== ROUTES.ONBOARDING) return { name: ROUTES.ONBOARDING }
  }

  return true
}
