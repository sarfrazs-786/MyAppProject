import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import * as authService from '@/services/authService'
import * as profileService from '@/services/profileService'
import type { AuthUser } from '@/types'

import { useDiaryStore } from './diary'
import { useFoodsStore } from './foods'
import { useProfileStore } from './profile'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const isAuthenticated = computed(() => user.value !== null)

  const profileStore = useProfileStore()
  const foodsStore = useFoodsStore()
  const diaryStore = useDiaryStore()

  let resolveReady: () => void = () => {}
  /** Resolves once the first auth state (and profile, if signed in) is known. */
  const ready = new Promise<void>((resolve) => {
    resolveReady = resolve
  })

  // Set synchronously so overlapping auth events never start the listeners twice.
  let startedUid: string | null = null

  async function handleAuthChange(next: AuthUser | null): Promise<void> {
    if (next) {
      const isNewSession = startedUid !== next.uid
      startedUid = next.uid
      try {
        await profileStore.load(next)
      } catch {
        // Profile will be retried on the next navigation; keep the session alive.
      }
      user.value = next
      if (isNewSession) {
        foodsStore.start(next.uid)
        diaryStore.start(next.uid)
      }
    } else {
      startedUid = null
      user.value = null
      foodsStore.stop()
      diaryStore.stop()
      profileStore.reset()
    }
    resolveReady()
  }

  function init(): void {
    authService.observeAuth((u) => void handleAuthChange(u))
  }

  /** Signs in and finishes loading the profile so the router can decide where to go. */
  async function completeSignIn(signIn: Promise<AuthUser>): Promise<void> {
    const signedIn = await signIn
    await handleAuthChange(signedIn)
  }

  const signUp = (email: string, password: string) =>
    completeSignIn(authService.signUpWithEmail(email, password))
  const signIn = (email: string, password: string) =>
    completeSignIn(authService.signInWithEmail(email, password))
  const signInGoogle = () => completeSignIn(authService.signInWithGoogle())

  const sendPasswordReset = (email: string) => authService.sendPasswordReset(email)
  const resendVerification = () => authService.resendVerificationEmail()
  const changePassword = (current: string, next: string) =>
    authService.changePassword(current, next)

  async function logOut(): Promise<void> {
    await authService.logOut()
    await handleAuthChange(null)
  }

  /** Permanently deletes all data and the account. Re-authenticates first. */
  async function deleteAccount(password?: string): Promise<void> {
    const current = user.value
    if (!current) throw new Error('Not signed in')
    await authService.reauthenticate(password)
    await profileService.deleteAllUserData(current.uid)
    await authService.deleteCurrentUser()
    await handleAuthChange(null)
  }

  return {
    user,
    isAuthenticated,
    ready,
    init,
    signUp,
    signIn,
    signInGoogle,
    sendPasswordReset,
    resendVerification,
    changePassword,
    logOut,
    deleteAccount,
  }
})
