<script setup lang="ts">
withDefaults(defineProps<{ height?: string; count?: number }>(), { height: '3.5rem', count: 1 })
</script>

<template>
  <div class="skeletons" aria-hidden="true">
    <div v-for="n in count" :key="n" class="skeleton" :style="{ height }" />
  </div>
</template>

<style scoped>
.skeletons {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.skeleton {
  border-radius: var(--radius-md);
  background: linear-gradient(
    90deg,
    var(--color-surface-2) 25%,
    var(--color-border) 50%,
    var(--color-surface-2) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  to {
    background-position: -200% 0;
  }
}
</style>
