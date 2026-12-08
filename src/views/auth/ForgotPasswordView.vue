<script setup lang="ts">
import { ref } from 'vue'

import AuthLayout from '@/components/layout/AuthLayout.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { ROUTES } from '@/constants/routes'
import { useAuthStore } from '@/stores/auth'
import { friendlyError } from '@/utils/errors'
import { validateEmail } from '@/utils/validators'

const auth = useAuthStore()

const email = ref('')
const touched = ref(false)
const loading = ref(false)
const sent = ref(false)
const error = ref<string | null>(null)

async function onSubmit(): Promise<void> {
  touched.value = true
  if (validateEmail(email.value)) return
  loading.value = true
  error.value = null
  try {
    await auth.sendPasswordReset(email.value)
    sent.value = true
  } catch (e) {
    const code = typeof e === 'object' && e !== null && 'code' in e ? String(e.code) : ''
    // Never reveal whether an account exists: treat "no such user" like success.
    if (code === 'auth/user-not-found') sent.value = true
    else error.value = friendlyError(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout title="Reset your password" subtitle="We'll email you a link to choose a new one.">
    <p v-if="sent" class="notice" role="status">
      If an account exists for {{ email }}, a reset link is on its way. Check your inbox.
    </p>
    <form v-else class="form" novalidate @submit.prevent="onSubmit">
      <BaseInput
        v-model="email"
        label="Email"
        type="email"
        autocomplete="email"
        inputmode="email"
        :error="touched ? validateEmail(email) : null"
      />
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <BaseButton type="submit" block :loading="loading">Send reset link</BaseButton>
    </form>
    <template #footer>
      <RouterLink :to="{ name: ROUTES.LOGIN }">Back to log in</RouterLink>
    </template>
  </AuthLayout>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.notice {
  padding: var(--space-3);
  background: var(--color-primary-soft);
  border-radius: var(--radius-md);
}
.error {
  color: var(--color-danger);
}
</style>
