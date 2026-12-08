import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as profileService from '@/services/profileService'
import { useProfileStore } from '@/stores/profile'
import type { AuthUser, UserProfile } from '@/types'

vi.mock('@/services/profileService')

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

describe('useProfileStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('load', () => {
    it('loads an existing profile', async () => {
      vi.mocked(profileService.getProfile).mockResolvedValue(PROFILE)
      const store = useProfileStore()

      await store.load(USER)

      expect(store.profile).toEqual(PROFILE)
      expect(profileService.createProfile).not.toHaveBeenCalled()
    })

    it('creates a profile for a brand-new account', async () => {
      vi.mocked(profileService.getProfile).mockResolvedValue(null)
      vi.mocked(profileService.createProfile).mockResolvedValue({ ...PROFILE, onboarded: false })
      const store = useProfileStore()

      await store.load(USER)

      expect(profileService.createProfile).toHaveBeenCalledWith('u1', {
        email: 'a@b.co',
        displayName: 'Ada',
      })
      expect(store.profile?.onboarded).toBe(false)
    })

    it('does not refetch once loaded for the same user', async () => {
      vi.mocked(profileService.getProfile).mockResolvedValue(PROFILE)
      const store = useProfileStore()

      await store.load(USER)
      await store.load(USER)

      expect(profileService.getProfile).toHaveBeenCalledTimes(1)
    })

    it('shares one in-flight request between concurrent callers', async () => {
      let resolve: (p: UserProfile) => void = () => {}
      vi.mocked(profileService.getProfile).mockReturnValue(
        new Promise<UserProfile>((r) => {
          resolve = r
        }),
      )
      const store = useProfileStore()

      const first = store.load(USER)
      const second = store.load(USER)
      resolve(PROFILE)
      await Promise.all([first, second])

      expect(profileService.getProfile).toHaveBeenCalledTimes(1)
    })

    it('loads again for a different user', async () => {
      vi.mocked(profileService.getProfile).mockResolvedValue(PROFILE)
      const store = useProfileStore()

      await store.load(USER)
      await store.load({ ...USER, uid: 'u2' })

      expect(profileService.getProfile).toHaveBeenCalledTimes(2)
      expect(profileService.getProfile).toHaveBeenLastCalledWith('u2')
    })

    it('rethrows failures and allows a retry', async () => {
      vi.mocked(profileService.getProfile)
        .mockRejectedValueOnce(new Error('offline'))
        .mockResolvedValueOnce(PROFILE)
      const store = useProfileStore()

      await expect(store.load(USER)).rejects.toThrow('offline')
      expect(store.profile).toBeNull()

      await store.load(USER)
      expect(store.profile).toEqual(PROFILE)
    })
  })

  describe('reset', () => {
    it('clears the profile so the next load fetches again', async () => {
      vi.mocked(profileService.getProfile).mockResolvedValue(PROFILE)
      const store = useProfileStore()
      await store.load(USER)

      store.reset()
      expect(store.profile).toBeNull()

      await store.load(USER)
      expect(profileService.getProfile).toHaveBeenCalledTimes(2)
    })
  })

  describe('update', () => {
    it('throws when not signed in', async () => {
      await expect(useProfileStore().update({ calorieGoal: 1800 })).rejects.toThrow('Not signed in')
      expect(profileService.updateProfile).not.toHaveBeenCalled()
    })

    it('saves the patch and merges it into local state', async () => {
      vi.mocked(profileService.getProfile).mockResolvedValue(PROFILE)
      const store = useProfileStore()
      await store.load(USER)

      await store.update({ calorieGoal: 1800, weeklyChangeLb: -1 })

      expect(profileService.updateProfile).toHaveBeenCalledWith('u1', {
        calorieGoal: 1800,
        weeklyChangeLb: -1,
      })
      expect(store.profile).toEqual({ ...PROFILE, calorieGoal: 1800, weeklyChangeLb: -1 })
    })

    it('leaves local state untouched when the save fails', async () => {
      vi.mocked(profileService.getProfile).mockResolvedValue(PROFILE)
      vi.mocked(profileService.updateProfile).mockRejectedValue(new Error('denied'))
      const store = useProfileStore()
      await store.load(USER)

      await expect(store.update({ calorieGoal: 1800 })).rejects.toThrow('denied')
      expect(store.profile?.calorieGoal).toBe(2000)
    })
  })
})
