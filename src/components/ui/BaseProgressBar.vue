<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  value: number
  max: number
  label: string
  status?: 'ok' | 'near' | 'over'
}>()

const percent = computed(() =>
  props.max > 0 ? Math.min(100, Math.max(0, (props.value / props.max) * 100)) : 0,
)
</script>

<template>
  <div
    class="bar"
    role="progressbar"
    :aria-label="label"
    :aria-valuenow="Math.round(value)"
    aria-valuemin="0"
    :aria-valuemax="Math.round(max)"
  >
    <div class="bar__fill" :class="`bar__fill--${status ?? 'ok'}`" :style="{ width: `${percent}%` }" />
  </div>
</template>

<style scoped>
.bar {
  height: 0.625rem;
  overflow: hidden;
  background: var(--color-surface-2);
  border-radius: var(--radius-full);
}
.bar__fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.bar__fill--ok {
  background: var(--gradient-primary);
}
.bar__fill--near {
  background: var(--color-warning);
}
.bar__fill--over {
  background: var(--color-danger);
}
</style>
