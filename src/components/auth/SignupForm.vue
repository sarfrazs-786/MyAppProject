<script setup lang="ts">
import { ref } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { validateEmail, validatePassword } from '@/utils/validators'

defineProps<{ loading?: boolean; error?: string | null }>()
const emit = defineEmits<{ submit: [payload: { email: string; password: string }] }>()

const email = ref('')
const password = ref('')
const confirm = ref('')
const touched = ref(false)

const emailError = () => (touched.value ? validateEmail(email.value) : null)
const passwordError = () => (touched.value ? validatePassword(password.value) : null)
const confirmError = () =>
  touched.value && confirm.value !== password.value ? 'Passwords do not match.' : null

function onSubmit(): void {
  touched.value = true
  if (validateEmail(email.value) || validatePassword(password.value) || confirm.value !== password.value) return
  emit('submit', { email: email.value, password: password.value })
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <BaseInput v-model="email" label="Email" type="email" autocomplete="email" inputmode="email" :error="emailError()" />
    <BaseInput
      v-model="password"
      label="Password"
      type="password"
      autocomplete="new-password"
      hint="At least 8 characters."
      :error="passwordError()"
    />
    <BaseInput
      v-model="confirm"
      label="Confirm password"
      type="password"
      autocomplete="new-password"
      :error="confirmError()"
    />
    <p v-if="error" class="form__error" role="alert">{{ error }}</p>
    <BaseButton type="submit" block :loading="loading">Create account</BaseButton>
  </form>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.form__error {
  color: var(--color-danger);
}
</style>
