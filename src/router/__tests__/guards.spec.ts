import type { RouteLocationNormalized } from 'vue-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ROUTES } from '@/constants/routes'
import { authGuard } from '@/router/guards'
import type { AuthUser, UserProfile } from '@/types'

// Stores are stubbed so these tests exercise only the guard's decision logic.
const state = vi.hoisted(() => ({
  auth: {
    user: null as AuthUser | null,
    ready: Promise.resolve(),
  },
  profile: {
    profile: null as UserProfile | null,
    load: vi.fn(),
  },
}))

vi.mock('@/stores/auth', () => ({ useAuthStore: () => state.auth }))
vi.mock('@/stores/profile', () => ({ useProfileStore: () => state.profile }))

const USER: AuthUser = {
  uid: 'u1',
  email: 'a@b.co',
  displayName: 'Ada',
  emailVerified: true,
  hasPassword: true,
}

function profile(onboarded: boolean): UserProfile {
  return { displayName: 'Ada', email: 'a@b.co', calorieGoal: 2000, onboarded }
}

function route(
  name: string,
  meta: Record<string, unknown> = {},
  fullPath = `/${name}`,
): RouteLocationNormalized {
  return { name, meta, fullPath } as unknown as RouteLocationNormalized
}

describe('authGuard', () => {
  beforeEach(() => {
    state.auth.user = null
    state.auth.ready = Promise.resolve()
    state.profile.profile = null
    state.profile.load.mockReset()
  })

  describe('signed out', () => {
    it('redirects protected routes to login, remembering where the user wanted to go', async () => {
      const result = await authGuard(route(ROUTES.DIARY, { requiresAuth: true }, '/diary?d=1'))
      expect(result).toEqual({ name: ROUTES.LOGIN, query: { redirect: '/diary?d=1' } })
    })

    it('allows guest-only and public routes', async () => {
      expect(await authGuard(route(ROUTES.LOGIN, { guestOnly: true }))).toBe(true)
      expect(await authGuard(route('about'))).toBe(true)
    })

    it('does not load a profile', async () => {
      await authGuard(route(ROUTES.LOGIN, { guestOnly: true }))
      expect(state.profile.load).not.toHaveBeenCalled()
    })
  })

  it('waits for the first auth state before deciding', async () => {
    let release: () => void = () => {}
    state.auth.ready = new Promise<void>((r) => {
      release = r
    })
    let decided = false
    const pending = authGuard(route(ROUTES.DIARY, { requiresAuth: true })).then((r) => {
      decided = true
      return r
    })

    await Promise.resolve()
    expect(decided).toBe(false)

    state.auth.user = USER
    state.profile.profile = profile(true)
    release()
    expect(await pending).toBe(true)
  })

  describe('signed in', () => {
    beforeEach(() => {
      state.auth.user = USER
    })

    it('bounces guest-only pages to the diary', async () => {
      state.profile.profile = profile(true)
      expect(await authGuard(route(ROUTES.LOGIN, { guestOnly: true }))).toEqual({ name: ROUTES.DIARY })
    })

    it('allows protected routes for onboarded users', async () => {
      state.profile.profile = profile(true)
      expect(await authGuard(route(ROUTES.DIARY, { requiresAuth: true }))).toBe(true)
      expect(state.profile.load).not.toHaveBeenCalled()
    })

    it('sends users who have not onboarded to onboarding', async () => {
      state.profile.profile = profile(false)
      expect(await authGuard(route(ROUTES.DIARY, { requiresAuth: true }))).toEqual({
        name: ROUTES.ONBOARDING,
      })
    })

    it('lets non-onboarded users stay on the onboarding route (no redirect loop)', async () => {
      state.profile.profile = profile(false)
      expect(await authGuard(route(ROUTES.ONBOARDING, { requiresAuth: true }))).toBe(true)
    })

    it('lets onboarded users revisit onboarding to recalculate their plan', async () => {
      state.profile.profile = profile(true)
      expect(await authGuard(route(ROUTES.ONBOARDING, { requiresAuth: true }))).toBe(true)
    })

    it('loads the profile when it is not in memory yet', async () => {
      state.profile.load.mockImplementation(async () => {
        state.profile.profile = profile(false)
      })
      const result = await authGuard(route(ROUTES.FOODS, { requiresAuth: true }))
      expect(state.profile.load).toHaveBeenCalledWith(USER)
      expect(result).toEqual({ name: ROUTES.ONBOARDING })
    })

    it('lets navigation continue if the profile cannot be loaded', async () => {
      state.profile.load.mockRejectedValue(new Error('offline'))
      expect(await authGuard(route(ROUTES.DIARY, { requiresAuth: true }))).toBe(true)
    })
  })
})
