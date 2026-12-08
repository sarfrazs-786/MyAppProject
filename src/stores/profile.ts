import { ref } from 'vue'
import { defineStore } from 'pinia'

import * as profileService from '@/services/profileService'
import type { AuthUser, ProfilePatch, UserProfile } from '@/types'

export const useProfileStore = defineStore('profile', () => {
  const profile = ref<UserProfile | null>(null)
  const uid = ref<string | null>(null)
  let pending: Promise<void> | null = null

  /** Loads the profile, creating it for brand-new accounts. Safe to call repeatedly. */
  function load(user: AuthUser): Promise<void> {
    if (uid.value === user.uid && profile.value) return Promise.resolve()
    if (pending && uid.value === user.uid) return pending
    uid.value = user.uid
    pending = (async () => {
      try {
        profile.value =
          (await profileService.getProfile(user.uid)) ??
          (await profileService.createProfile(user.uid, {
            email: user.email,
            displayName: user.displayName,
          }))
      } catch (e) {
        uid.value = null
        throw e
      } finally {
        pending = null
      }
    })()
    return pending
  }

  function reset(): void {
    profile.value = null
    uid.value = null
    pending = null
  }

  async function update(patch: ProfilePatch): Promise<void> {
    if (!uid.value || !profile.value) throw new Error('Not signed in')
    await profileService.updateProfile(uid.value, patch)
    profile.value = { ...profile.value, ...patch }
  }

  return { profile, load, reset, update }
})

