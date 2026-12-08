<script setup lang="ts">
import BaseButton from './BaseButton.vue'
import BaseModal from './BaseModal.vue'

const open = defineModel<boolean>({ required: true })

withDefaults(
  defineProps<{
    title: string
    message: string
    confirmLabel?: string
    danger?: boolean
    loading?: boolean
  }>(),
  { confirmLabel: 'Confirm' },
)

defineEmits<{ confirm: [] }>()
</script>

<template>
  <BaseModal v-model="open" :title="title">
    <p class="message">{{ message }}</p>
    <slot />
    <template #footer>
      <div class="actions">
        <BaseButton variant="secondary" @click="open = false">Cancel</BaseButton>
        <BaseButton :variant="danger ? 'danger' : 'primary'" :loading="loading" @click="$emit('confirm')">
          {{ confirmLabel }}
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
.message {
  color: var(--color-text-muted);
  margin-bottom: var(--space-3);
}
.actions {
  display: flex;
  gap: var(--space-3);
  justify-content: flex-end;
}
</style>
