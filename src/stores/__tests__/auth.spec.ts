import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as authService from '@/services/authService'
import * as entryService from '@/services/entryService'
import * as foodService from '@/services/foodService'
import * as profileService from '@/services/profileService'
import { useAuthStore } from '@/stores/auth'
import { useDiaryStore } from '@/stores/diary'
import { useFoodsStore } from '@/stores/foods'
import { useProfileStore } from '@/stores/profile'
import type { AuthUser, UserProfile } from '@/types'

vi.mock('@/services/authService')
vi.mock('@/services/profileService')
vi.mock('@/services/foodService')
vi.mock('@/services/entryService')

const USER: AuthUser = {
  uid: 'u1',
  email: 'a@b.co',
  displayName: 'Ada',
  emailVerified: true,
  hasPassword: true,
}

const PROFILE: UserProfile = {
  displayName: 'Ada',
  email: 'a@b.co',
  calorieGoal: 2000,
  onboarded: true,
}

describe('useAuthStore', () => {
  let emitAuth: (user: AuthUser | null) => void
  const stopFoods = vi.fn()
  const stopDiary = vi.fn()

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.mocked(authService.observeAuth).mockImplementation((cb) => {
      emitAuth = cb
      return () => {}
    })
    vi.mocked(profileService.getProfile).mockResolvedValue(PROFILE)
    vi.mocked(foodService.subscribeFoods).mockReturnValue(stopFoods)
    vi.mocked(entryService.subscribeEntriesForDate).mockReturnValue(stopDiary)
  })

  it('starts signed out', () => {
    const store = useAuthStore()
    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
  })

  describe('auth state changes', () => {
    it('signs in: loads the profile, sets the user, starts data listeners, resolves ready', async () => {
      const store = useAuthStore()
      store.init()

      emitAuth(USER)
      await store.ready

      expect(store.user).toEqual(USER)
      expect(store.isAuthenticated).toBe(true)
      expect(useProfileStore().profile).toEqual(PROFILE)
      expect(foodService.subscribeFoods).toHaveBeenCalledWith('u1', expect.any(Function), expect.any(Function))
      expect(entryService.subscribeEntriesForDate).toHaveBeenCalledWith(
        'u1',
        expect.any(String),
        expect.any(Function),
        expect.any(Function),
      )
    })

    it('resolves ready for a signed-out first state too', async () => {
      const store = useAuthStore()
      store.init()
      emitAuth(null)
      await store.ready
      expect(store.user).toBeNull()
    })

    it('does not restart listeners when the same user is re-emitted (e.g. token refresh)', async () => {
      const store = useAuthStore()
      store.init()

      emitAuth(USER)
      await store.ready
      emitAuth({ ...USER, emailVerified: false })
      await vi.waitFor(() => expect(store.user?.emailVerified).toBe(false))

      expect(foodService.subscribeFoods).toHaveBeenCalledTimes(1)
      expect(entryService.subscribeEntriesForDate).toHaveBeenCalledTimes(1)
    })

    it('keeps the session when the profile fails to load', async () => {
      vi.mocked(profileService.getProfile).mockRejectedValue(new Error('offline'))
      const store = useAuthStore()
      store.init()

      emitAuth(USER)
      await store.ready

      expect(store.user).toEqual(USER)
      expect(useProfileStore().profile).toBeNull()
    })

    it('signing out clears the user and tears everything down', async () => {
      const store = useAuthStore()
      store.init()
      emitAuth(USER)
      await store.ready

      emitAuth(null)
      await vi.waitFor(() => expect(store.user).toBeNull())

      expect(stopFoods).toHaveBeenCalled()
      expect(stopDiary).toHaveBeenCalled()
      expect(useProfileStore().profile).toBeNull()
      expect(useFoodsStore().foods).toEqual([])
      expect(useDiaryStore().entries).toEqual([])
    })

    it('restarts listeners when a different user signs in after sign-out', async () => {
      const store = useAuthStore()
      store.init()
      emitAuth(USER)
      await store.ready
      emitAuth(null)
      await vi.waitFor(() => expect(store.user).toBeNull())

      emitAuth({ ...USER, uid: 'u2' })
      await vi.waitFor(() => expect(store.user?.uid).toBe('u2'))

      expect(foodService.subscribeFoods).toHaveBeenCalledTimes(2)
      expect(foodService.subscribeFoods).toHaveBeenLastCalledWith('u2', expect.any(Function), expect.any(Function))
    })
  })

  describe('sign in / up', () => {
    it.each([
      ['signIn', () => useAuthStore().signIn('a@b.co', 'secret123'), 'signInWithEmail'],
      ['signUp', () => useAuthStore().signUp('a@b.co', 'secret123'), 'signUpWithEmail'],
      ['signInGoogle', () => useAuthStore().signInGoogle(), 'signInWithGoogle'],
    ] as const)('%s completes the session before resolving', async (_name, act, serviceFn) => {
      vi.mocked(authService[serviceFn]).mockResolvedValue(USER)

      await act()

      const store = useAuthStore()
      expect(store.user).toEqual(USER)
      expect(useProfileStore().profile).toEqual(PROFILE)
    })

    it('passes credentials through to the service', async () => {
      vi.mocked(authService.signInWithEmail).mockResolvedValue(USER)
      await useAuthStore().signIn('a@b.co', 'secret123')
      expect(authService.signInWithEmail).toHaveBeenCalledWith('a@b.co', 'secret123')
    })

    it('propagates sign-in failures and leaves the user signed out', async () => {
      const failure = { code: 'auth/invalid-credential' }
      vi.mocked(authService.signInWithEmail).mockRejectedValue(failure)
      const store = useAuthStore()

      await expect(store.signIn('a@b.co', 'bad')).rejects.toBe(failure)
      expect(store.user).toBeNull()
    })
  })

  describe('logOut', () => {
    it('signs out of the service and clears local state', async () => {
      vi.mocked(authService.signInWithEmail).mockResolvedValue(USER)
      const store = useAuthStore()
      await store.signIn('a@b.co', 'secret123')

      await store.logOut()

      expect(authService.logOut).toHaveBeenCalled()
      expect(store.user).toBeNull()
      expect(useProfileStore().profile).toBeNull()
    })
  })

  describe('deleteAccount', () => {
    it('refuses when not signed in, without calling any service', async () => {
      await expect(useAuthStore().deleteAccount('pw')).rejects.toThrow('Not signed in')
      expect(authService.reauthenticate).not.toHaveBeenCalled()
      expect(profileService.deleteAllUserData).not.toHaveBeenCalled()
    })

    it('re-authenticates, then deletes data, then the account, then clears state — in that order', async () => {
      const calls: string[] = []
      vi.mocked(authService.signInWithEmail).mockResolvedValue(USER)
      vi.mocked(authService.reauthenticate).mockImplementation(async () => void calls.push('reauth'))
      vi.mocked(profileService.deleteAllUserData).mockImplementation(async () => void calls.push('data'))
      vi.mocked(authService.deleteCurrentUser).mockImplementation(async () => void calls.push('user'))
      const store = useAuthStore()
      await store.signIn('a@b.co', 'secret123')

      await store.deleteAccount('secret123')

      expect(calls).toEqual(['reauth', 'data', 'user'])
      expect(authService.reauthenticate).toHaveBeenCalledWith('secret123')
      expect(profileService.deleteAllUserData).toHaveBeenCalledWith('u1')
      expect(store.user).toBeNull()
    })

    it('does not delete any data when re-authentication fails', async () => {
      vi.mocked(authService.signInWithEmail).mockResolvedValue(USER)
      vi.mocked(authService.reauthenticate).mockRejectedValue({ code: 'auth/wrong-password' })
      const store = useAuthStore()
      await store.signIn('a@b.co', 'secret123')

      await expect(store.deleteAccount('wrong')).rejects.toMatchObject({ code: 'auth/wrong-password' })

      expect(profileService.deleteAllUserData).not.toHaveBeenCalled()
      expect(authService.deleteCurrentUser).not.toHaveBeenCalled()
      expect(store.user).toEqual(USER)
    })
  })

  describe('pass-through actions', () => {
    it('forwards password reset, verification and password change', async () => {
      const store = useAuthStore()
      await store.sendPasswordReset('a@b.co')
      await store.resendVerification()
      await store.changePassword('old', 'new')

      expect(authService.sendPasswordReset).toHaveBeenCalledWith('a@b.co')
      expect(authService.resendVerificationEmail).toHaveBeenCalled()
      expect(authService.changePassword).toHaveBeenCalledWith('old', 'new')
    })
  })
})
