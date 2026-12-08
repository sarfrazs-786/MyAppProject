<script setup lang="ts" generic="T extends string">
import { useId } from 'vue'

const model = defineModel<T>({ required: true })

defineProps<{
  label: string
  options: readonly { value: T; label: string }[]
}>()

const id = useId()
</script>

<template>
  <div class="field">
    <label class="field__label" :for="id">{{ label }}</label>
    <select :id="id" v-model="model" class="field__select">
      <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.field__label {
  font-size: var(--font-size-sm);
  font-weight: 600;
}
.field__select {
  min-height: var(--touch-target);
  padding: 0 var(--space-3);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}
</style>
