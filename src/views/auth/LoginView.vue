<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import GoogleSignInButton from '@/components/auth/GoogleSignInButton.vue'
import LoginForm from '@/components/auth/LoginForm.vue'
import AuthLayout from '@/components/layout/AuthLayout.vue'
import { ROUTES } from '@/constants/routes'
import { useAuthStore } from '@/stores/auth'
import { friendlyError, isCancelledError } from '@/utils/errors'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const loading = ref(false)
const error = ref<string | null>(null)

async function run(action: () => Promise<void>): Promise<void> {
  loading.value = true
  error.value = null
  try {
    await action()
    const redirect = route.query.redirect
    // Only follow in-app paths to avoid open redirects.
    const destination =
      typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
        ? redirect
        : null
    await router.replace(destination ?? { name: ROUTES.DIARY })
  } catch (e) {
    if (!isCancelledError(e)) error.value = friendlyError(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout title="Welcome back" subtitle="Log in to track today's meals.">
    <LoginForm
      :loading="loading"
      :error="error"
      @submit="({ email, password }) => run(() => auth.signIn(email, password))"
    />
    <RouterLink :to="{ name: ROUTES.FORGOT_PASSWORD }">Forgot password?</RouterLink>
    <GoogleSignInButton :loading="loading" @click="run(() => auth.signInGoogle())" />
    <template #footer>
      New here? <RouterLink :to="{ name: ROUTES.SIGNUP }">Create an account</RouterLink>
    </template>
  </AuthLayout>
</template>
