<script setup lang="ts">
import BaseToast from '@/components/ui/BaseToast.vue'
import { useToast } from '@/composables/useToast'

const { toasts, dismiss } = useToast()

function runAction(id: number, action?: () => void): void {
  action?.()
  dismiss(id)
}
</script>

<template>
  <div class="host">
    <BaseToast
      v-for="t in toasts"
      :key="t.id"
      :message="t.message"
      :kind="t.kind"
      :action-label="t.actionLabel"
      @action="runAction(t.id, t.onAction)"
      @dismiss="dismiss(t.id)"
    />
  </div>
</template>

<style scoped>
.host {
  position: fixed;
  right: var(--space-4);
  bottom: calc(var(--tab-bar-height) + var(--space-4) + env(safe-area-inset-bottom));
  left: var(--space-4);
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-width: calc(var(--content-max-width) - 2 * var(--space-4));
  margin: 0 auto;
  pointer-events: none;
}
.host > * {
  pointer-events: auto;
}
</style>
