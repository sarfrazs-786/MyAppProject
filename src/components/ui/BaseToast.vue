<script setup lang="ts">
defineProps<{
  message: string
  kind: 'success' | 'error' | 'info'
  actionLabel?: string
}>()

defineEmits<{ action: []; dismiss: [] }>()
</script>

<template>
  <div class="toast" :class="`toast--${kind}`" :role="kind === 'error' ? 'alert' : 'status'">
    <span class="toast__message">{{ message }}</span>
    <button v-if="actionLabel" class="toast__action" type="button" @click="$emit('action')">
      {{ actionLabel }}
    </button>
    <button class="toast__close" type="button" aria-label="Dismiss" @click="$emit('dismiss')">✕</button>
  </div>
</template>

<style scoped>
.toast {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--color-text);
  color: var(--color-bg);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-raised);
}
.toast--error {
  background: var(--color-danger);
  color: var(--color-on-danger);
}
.toast__message {
  flex: 1;
}
.toast__action,
.toast__close {
  min-height: var(--touch-target);
  padding: 0 var(--space-2);
  background: transparent;
  border: 0;
  color: inherit;
}
.toast__action {
  font-weight: 700;
  text-decoration: underline;
}
</style>
