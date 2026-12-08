<script setup lang="ts">
import { ref, watch } from 'vue'

import BaseConfirmDialog from '@/components/ui/BaseConfirmDialog.vue'
import BaseInput from '@/components/ui/BaseInput.vue'

const open = defineModel<boolean>({ required: true })

const props = defineProps<{ needsPassword: boolean; loading?: boolean; error?: string | null }>()
const emit = defineEmits<{ confirm: [password: string | undefined] }>()

const password = ref('')

watch(open, (isOpen) => {
  if (isOpen) password.value = ''
})

function onConfirm(): void {
  emit('confirm', props.needsPassword ? password.value : undefined)
}
</script>

<template>
  <BaseConfirmDialog
    v-model="open"
    title="Delete account?"
    message="This permanently deletes your account, your food library and every diary entry. It cannot be undone."
    confirm-label="Delete everything"
    danger
    :loading="loading"
    @confirm="onConfirm"
  >
    <BaseInput
      v-if="needsPassword"
      v-model="password"
      label="Confirm your password"
      type="password"
      autocomplete="current-password"
    />
    <p v-else class="note">You'll be asked to sign in with Google again to confirm.</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </BaseConfirmDialog>
</template>

<style scoped>
.note {
  color: var(--color-text-muted);
}
.error {
  margin-top: var(--space-2);
  color: var(--color-danger);
}
</style>
