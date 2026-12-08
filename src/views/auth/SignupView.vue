<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import GoogleSignInButton from '@/components/auth/GoogleSignInButton.vue'
import SignupForm from '@/components/auth/SignupForm.vue'
import AuthLayout from '@/components/layout/AuthLayout.vue'
import { ROUTES } from '@/constants/routes'
import { useAuthStore } from '@/stores/auth'
import { friendlyError, isCancelledError } from '@/utils/errors'

const auth = useAuthStore()
const router = useRouter()

const loading = ref(false)
const error = ref<string | null>(null)

async function run(action: () => Promise<void>): Promise<void> {
  loading.value = true
  error.value = null
  try {
    await action()
    // The guard sends brand-new accounts to onboarding.
    await router.replace({ name: ROUTES.DIARY })
  } catch (e) {
    if (!isCancelledError(e)) error.value = friendlyError(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout title="Create your account" subtitle="Log meals, reuse your own foods, hit your goal.">
    <SignupForm
      :loading="loading"
      :error="error"
      @submit="({ email, password }) => run(() => auth.signUp(email, password))"
    />
    <GoogleSignInButton :loading="loading" @click="run(() => auth.signInGoogle())" />
    <template #footer>
      Already have an account? <RouterLink :to="{ name: ROUTES.LOGIN }">Log in</RouterLink>
    </template>
  </AuthLayout>
</template>
