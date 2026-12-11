<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'

const open = defineModel<boolean>({ required: true })

defineProps<{ title: string; variant?: 'dialog' | 'sheet' }>()

function close(): void {
  open.value = false
}

function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') close()
}

watch(
  open,
  (isOpen) => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    if (isOpen) window.addEventListener('keydown', onKeydown)
    else window.removeEventListener('keydown', onKeydown)
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="overlay" :class="`overlay--${variant ?? 'dialog'}`" @click.self="close">
        <div class="panel" role="dialog" aria-modal="true" :aria-label="title">
          <header class="panel__header">
            <h2 class="panel__title">{{ title }}</h2>
            <button class="panel__close" type="button" aria-label="Close" @click="close">✕</button>
          </header>
          <div class="panel__body"><slot /></div>
          <footer v-if="$slots.footer" class="panel__footer"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-sheet);
  display: flex;
  justify-content: center;
  background: var(--color-overlay);
  backdrop-filter: blur(4px);
}
.overlay--dialog {
  align-items: center;
  padding: var(--space-4);
}
.overlay--sheet {
  align-items: flex-end;
}
.panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: var(--content-max-width);
  max-height: 90vh;
  background: var(--color-surface);
  box-shadow: var(--shadow-sheet);
}
.overlay--dialog .panel {
  max-width: 24rem;
  border-radius: var(--radius-lg);
}
.overlay--sheet .panel {
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
}
.overlay--sheet .panel::before {
  content: '';
  align-self: center;
  width: 2.5rem;
  height: 0.3rem;
  margin-top: var(--space-2);
  background: var(--color-border);
  border-radius: var(--radius-full);
}
.panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4) var(--space-4) var(--space-2);
}
.panel__title {
  font-size: var(--font-size-lg);
}
.panel__close {
  width: var(--touch-target);
  height: var(--touch-target);
  background: var(--color-surface-2);
  border: 0;
  border-radius: var(--radius-full);
  color: var(--color-text-muted);
}
.panel__body {
  padding: var(--space-2) var(--space-4) var(--space-4);
  overflow-y: auto;
}
.panel__footer {
  padding: var(--space-3) var(--space-4) calc(var(--space-4) + env(safe-area-inset-bottom));
  border-top: 1px solid var(--color-border);
}
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.18s;
}
.modal-enter-active .panel,
.modal-leave-active .panel {
  transition: transform 0.18s;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.overlay--sheet.modal-enter-from .panel,
.overlay--sheet.modal-leave-to .panel {
  transform: translateY(2rem);
}
</style>
