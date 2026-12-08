<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import AppearanceSection from '@/components/profile/AppearanceSection.vue'
import CaloriePlanSection from '@/components/profile/CaloriePlanSection.vue'
import ChangePasswordForm from '@/components/profile/ChangePasswordForm.vue'
import DeleteAccountDialog from '@/components/profile/DeleteAccountDialog.vue'
import ProfileForm from '@/components/profile/ProfileForm.vue'
import PageHeader from '@/components/layout/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useToast } from '@/composables/useToast'
import { ROUTES } from '@/constants/routes'
import { useAuthStore } from '@/stores/auth'
import { useProfileStore } from '@/stores/profile'
import { friendlyError, isCancelledError } from '@/utils/errors'

const auth = useAuthStore()
const profileStore = useProfileStore()
const router = useRouter()
const toast = useToast()

const saving = ref(false)
const passwordSaving = ref(false)
const passwordError = ref<string | null>(null)
const passwordForm = ref<InstanceType<typeof ChangePasswordForm> | null>(null)
const deleteOpen = ref(false)
const deleting = ref(false)
const deleteError = ref<string | null>(null)

async function saveProfile(patch: { displayName: string; calorieGoal: number }): Promise<void> {
  saving.value = true
  try {
    await profileStore.update(patch)
    toast.success('Profile saved')
  } catch (e) {
    toast.error(friendlyError(e))
  } finally {
    saving.value = false
  }
}

async function changePassword({ current, next }: { current: string; next: string }): Promise<void> {
  passwordSaving.value = true
  passwordError.value = null
  try {
    await auth.changePassword(current, next)
    passwordForm.value?.reset()
    toast.success('Password changed')
  } catch (e) {
    passwordError.value = friendlyError(e)
  } finally {
    passwordSaving.value = false
  }
}

async function resendVerification(): Promise<void> {
  try {
    await auth.resendVerification()
    toast.success('Verification email sent')
  } catch (e) {
    toast.error(friendlyError(e))
  }
}

async function logOut(): Promise<void> {
  try {
    await auth.logOut()
    await router.replace({ name: ROUTES.LOGIN })
  } catch (e) {
    toast.error(friendlyError(e))
  }
}

async function deleteAccount(password: string | undefined): Promise<void> {
  deleting.value = true
  deleteError.value = null
  try {
    await auth.deleteAccount(password)
    deleteOpen.value = false
    await router.replace({ name: ROUTES.LOGIN })
  } catch (e) {
    if (!isCancelledError(e)) deleteError.value = friendlyError(e)
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="page">
    <PageHeader title="Settings" />

    <p v-if="auth.user && !auth.user.emailVerified && auth.user.hasPassword" class="banner" role="status">
      Your email isn't verified yet.
      <button class="banner__link" type="button" @click="resendVerification">Resend email</button>
    </p>

    <section class="section">
      <ProfileForm v-if="profileStore.profile" :profile="profileStore.profile" :saving="saving" @save="saveProfile" />
    </section>

    <CaloriePlanSection
      v-if="profileStore.profile"
      :profile="profileStore.profile"
      @recalculate="router.push({ name: ROUTES.ONBOARDING })"
    />

    <AppearanceSection />

    <section v-if="auth.user?.hasPassword" class="section">
      <h2>Password</h2>
      <ChangePasswordForm ref="passwordForm" :saving="passwordSaving" :error="passwordError" @submit="changePassword" />
    </section>

    <section class="section section--actions">
      <BaseButton variant="secondary" block @click="logOut">Log out</BaseButton>
      <BaseButton variant="ghost" block @click="deleteOpen = true">Delete account and all data</BaseButton>
    </section>

    <DeleteAccountDialog
      v-model="deleteOpen"
      :needs-password="auth.user?.hasPassword ?? false"
      :loading="deleting"
      :error="deleteError"
      @confirm="deleteAccount"
    />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-top: var(--space-2);
}
.section {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}
.section--actions {
  background: transparent;
  box-shadow: none;
  padding: 0;
}
.banner {
  padding: var(--space-3);
  background: var(--color-warning-soft);
  border-radius: var(--radius-md);
}
.banner__link {
  padding: 0;
  background: none;
  border: 0;
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: underline;
}
</style>
