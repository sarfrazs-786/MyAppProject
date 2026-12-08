<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <main class="auth">
    <div class="auth__card">
      <p class="auth__brand">🥗 Calorie Tracker</p>
      <h1 class="auth__title">{{ title }}</h1>
      <p v-if="subtitle" class="auth__subtitle">{{ subtitle }}</p>
      <slot />
      <div v-if="$slots.footer" class="auth__footer"><slot name="footer" /></div>
    </div>
  </main>
</template>

<style scoped>
.auth {
  display: flex;
  justify-content: center;
  min-height: 100vh;
  padding: var(--space-5) var(--space-4);
}
.auth__card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  width: 100%;
  max-width: 26rem;
  height: fit-content;
  margin-top: var(--space-5);
}
.auth__brand {
  font-weight: 700;
  color: var(--color-primary);
}
.auth__title {
  font-size: var(--font-size-xl);
}
.auth__subtitle {
  color: var(--color-text-muted);
  margin-top: calc(var(--space-2) * -1);
}
.auth__footer {
  text-align: center;
  color: var(--color-text-muted);
}
</style>
