<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number
    max: number
    label: string
    status?: 'ok' | 'near' | 'over'
    size?: 'sm' | 'md'
  }>(),
  { status: 'ok', size: 'md' },
)

const RADIUS = 44
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const fraction = computed(() =>
  props.max > 0 ? Math.min(1, Math.max(0, props.value / props.max)) : 0,
)
const dashOffset = computed(() => CIRCUMFERENCE * (1 - fraction.value))
</script>

<template>
  <div
    class="ring"
    :class="`ring--${size}`"
    role="progressbar"
    :aria-label="label"
    :aria-valuenow="Math.round(value)"
    aria-valuemin="0"
    :aria-valuemax="Math.round(max)"
  >
    <svg class="ring__svg" viewBox="0 0 100 100" aria-hidden="true">
      <circle class="ring__track" cx="50" cy="50" :r="RADIUS" />
      <circle
        class="ring__fill"
        :class="`ring__fill--${status}`"
        cx="50"
        cy="50"
        :r="RADIUS"
        :stroke-dasharray="CIRCUMFERENCE"
        :stroke-dashoffset="dashOffset"
      />
    </svg>
    <div class="ring__center"><slot /></div>
  </div>
</template>

<style scoped>
.ring {
  position: relative;
  flex: none;
}
.ring--md {
  width: 8.5rem;
  height: 8.5rem;
}
.ring--sm {
  width: var(--touch-target);
  height: var(--touch-target);
}
.ring__svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}
.ring__track,
.ring__fill {
  fill: none;
  stroke-width: 9;
}
.ring__track {
  stroke: var(--ring-track, var(--color-surface-2));
}
.ring__fill {
  stroke-linecap: round;
  transition: stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}
.ring__fill--ok {
  stroke: var(--ring-fill, var(--color-primary));
}
.ring__fill--near {
  stroke: var(--ring-warning, var(--color-warning));
}
.ring__fill--over {
  stroke: var(--ring-danger, var(--color-danger));
}
.ring__center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
</style>
