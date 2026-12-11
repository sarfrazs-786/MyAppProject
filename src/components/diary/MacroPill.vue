<script setup lang="ts">
defineProps<{ label: string; value: string; tone: 'protein' | 'carbs' | 'fat' }>()
</script>

<template>
  <div class="pill">
    <dt class="pill__label"><span class="pill__dot" :class="`pill__dot--${tone}`" aria-hidden="true" />{{ label }}</dt>
    <dd class="pill__value">{{ value }}</dd>
  </div>
</template>

<style scoped>
.pill {
  padding: var(--space-2) var(--space-3);
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  text-align: center;
}
.pill__label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
.pill__dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: var(--radius-full);
}
.pill__dot--protein {
  background: var(--color-protein);
}
.pill__dot--carbs {
  background: var(--color-carbs);
}
.pill__dot--fat {
  background: var(--color-fat);
}
.pill__value {
  margin: 0;
  font-weight: 800;
}
</style>
