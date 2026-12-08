<script setup lang="ts">
import { useId } from 'vue'

const model = defineModel<number>({ required: true })

defineProps<{
  label: string
  min: number
  max: number
  step: number
  /** Human-readable value for screen readers, e.g. "Lose 1 lb per week". */
  valueText?: string
}>()

const id = useId()
</script>

<template>
  <div class="slider">
    <label class="slider__label" :for="id">{{ label }}</label>
    <input
      :id="id"
      v-model.number="model"
      class="slider__input"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :aria-valuetext="valueText"
    />
    <div class="slider__ends" aria-hidden="true">
      <slot name="start" />
      <slot name="end" />
    </div>
  </div>
</template>

<style scoped>
.slider {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.slider__label {
  font-size: var(--font-size-sm);
  font-weight: 600;
}
.slider__input {
  width: 100%;
  height: var(--touch-target);
  accent-color: var(--color-primary);
}
.slider__ends {
  display: flex;
  justify-content: space-between;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
