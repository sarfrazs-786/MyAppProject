<script setup lang="ts">
defineProps<{ title: string; showBack?: boolean }>()
defineEmits<{ back: [] }>()
</script>

<template>
  <header class="header">
    <button v-if="showBack" class="header__back" type="button" aria-label="Back" @click="$emit('back')">
      ←
    </button>
    <h1 class="header__title">{{ title }}</h1>
    <div class="header__actions"><slot /></div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 3.5rem;
}
.header__back {
  width: var(--touch-target);
  height: var(--touch-target);
  margin-left: calc(var(--space-2) * -1);
  background: transparent;
  border: 0;
  font-size: var(--font-size-lg);
}
.header__title {
  flex: 1;
  font-size: var(--font-size-lg);
}
.header__actions {
  display: flex;
  gap: var(--space-2);
}
</style>
