<script setup lang="ts">
import { ref } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { validatePassword } from '@/utils/validators'

defineProps<{ saving?: boolean; error?: string | null }>()
const emit = defineEmits<{ submit: [payload: { current: string; next: string }] }>()

const current = ref('')
const next = ref('')
const touched = ref(false)

const currentError = () => (touched.value && !current.value ? 'Enter your current password.' : null)
const nextError = () => (touched.value ? validatePassword(next.value) : null)

function onSubmit(): void {
  touched.value = true
  if (!current.value || validatePassword(next.value)) return
  emit('submit', { current: current.value, next: next.value })
}

/** Called by the parent after a successful change. */
function reset(): void {
  current.value = ''
  next.value = ''
  touched.value = false
}
defineExpose({ reset })
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <BaseInput v-model="current" label="Current password" type="password" autocomplete="current-password" :error="currentError()" />
    <BaseInput v-model="next" label="New password" type="password" autocomplete="new-password" :error="nextError()" />
    <p v-if="error" class="form__error" role="alert">{{ error }}</p>
    <BaseButton type="submit" variant="secondary" :loading="saving">Change password</BaseButton>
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
