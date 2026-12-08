<script setup lang="ts">
import { ref, useId, watch } from 'vue'

import { formatNumber } from '@/utils/format'
import { parseNumber } from '@/utils/validators'

const model = defineModel<number>({ required: true })

const props = withDefaults(
  defineProps<{ label: string; step?: number; min?: number; max?: number; error?: string | null }>(),
  { step: 0.5, min: 0.25, max: 100 },
)

const id = useId()
const draft = ref(formatNumber(model.value))

// Keep the text in sync when the value changes from outside (but not while typing).
watch(model, (value) => {
  // NaN is how invalid typed text is reported; overwriting the draft would show "NaN".
  if (Number.isNaN(value)) return
  if (parseNumber(draft.value) !== value) draft.value = formatNumber(value)
})

function onInput(event: Event): void {
  draft.value = (event.target as HTMLInputElement).value
  const n = parseNumber(draft.value)
  // Invalid text is kept as-is; the parent reports it through `error`.
  model.value = n ?? Number.NaN
}

function bump(direction: 1 | -1): void {
  const base = Number.isFinite(model.value) ? model.value : props.min
  const next = Math.min(props.max, Math.max(props.min, base + direction * props.step))
  model.value = Math.round(next * 100) / 100
  draft.value = formatNumber(model.value)
}
</script>

<template>
  <div class="stepper">
    <label class="stepper__label" :for="id">{{ label }}</label>
    <div class="stepper__row" :class="{ 'stepper__row--error': error }">
      <button class="stepper__btn" type="button" aria-label="Decrease" @click="bump(-1)">−</button>
      <input
        :id="id"
        class="stepper__input"
        type="text"
        inputmode="decimal"
        :value="draft"
        :aria-invalid="error ? 'true' : undefined"
        @input="onInput"
      />
      <button class="stepper__btn" type="button" aria-label="Increase" @click="bump(1)">+</button>
    </div>
    <p v-if="error" class="stepper__error">{{ error }}</p>
  </div>
</template>

<style scoped>
.stepper {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.stepper__label {
  font-size: var(--font-size-sm);
  font-weight: 600;
}
.stepper__row {
  display: flex;
  align-items: center;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}
.stepper__row--error {
  border-color: var(--color-danger);
}
.stepper__btn {
  width: var(--touch-target);
  height: var(--touch-target);
  background: transparent;
  border: 0;
  font-size: var(--font-size-lg);
  color: var(--color-primary);
}
.stepper__input {
  flex: 1;
  min-width: 0;
  height: var(--touch-target);
  text-align: center;
  background: transparent;
  border: 0;
  outline: 0;
  font-weight: 600;
}
.stepper__error {
  font-size: var(--font-size-sm);
  color: var(--color-danger);
}
</style>
