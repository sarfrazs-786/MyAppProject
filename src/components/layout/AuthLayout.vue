<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <main class="auth">
    <div class="auth__card">
      <p class="auth__brand"><span class="auth__logo" aria-hidden="true">🥗</span>Calorie Tracker</p>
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
  align-items: flex-start;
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
  padding: var(--space-5);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-raised);
}
.auth__brand {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-weight: 800;
  color: var(--color-primary);
}
.auth__logo {
  display: grid;
  place-items: center;
  width: var(--touch-target);
  height: var(--touch-target);
  background: var(--color-primary-soft);
  border-radius: var(--radius-md);
  font-size: var(--font-size-lg);
}
.auth__title {
  font-size: var(--font-size-xl);
  line-height: 1.15;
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
