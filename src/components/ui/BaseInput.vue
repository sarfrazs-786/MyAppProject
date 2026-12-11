<script setup lang="ts">
import { computed, useId } from 'vue'

const model = defineModel<string>({ required: true })

const props = defineProps<{
  label: string
  type?: 'text' | 'email' | 'password' | 'date' | 'search'
  inputmode?: 'text' | 'decimal' | 'numeric' | 'email' | 'search'
  autocomplete?: string
  placeholder?: string
  error?: string | null
  hint?: string
  suffix?: string
  maxlength?: number
  disabled?: boolean
  autofocus?: boolean
}>()

const id = useId()
const messageId = computed(() => `${id}-msg`)
const hasMessage = computed(() => Boolean(props.error || props.hint))
</script>

<template>
  <div class="field">
    <label class="field__label" :for="id">{{ label }}</label>
    <div class="field__control" :class="{ 'field__control--error': error }">
      <input
        :id="id"
        v-model="model"
        class="field__input"
        :type="type ?? 'text'"
        :inputmode="inputmode"
        :autocomplete="autocomplete"
        :placeholder="placeholder"
        :maxlength="maxlength"
        :disabled="disabled"
        :autofocus="autofocus"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="hasMessage ? messageId : undefined"
      />
      <span v-if="suffix" class="field__suffix">{{ suffix }}</span>
    </div>
    <p v-if="hasMessage" :id="messageId" class="field__msg" :class="{ 'field__msg--error': error }">
      {{ error || hint }}
    </p>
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
  font-weight: 700;
}
.field__control {
  display: flex;
  align-items: center;
  min-height: var(--touch-target);
  padding: 0 var(--space-3);
  background: var(--color-surface-2);
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  transition: border-color 0.15s, background-color 0.15s, box-shadow 0.15s;
}
.field__control:focus-within {
  background: var(--color-surface);
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px var(--color-primary-soft);
}
.field__control--error {
  border-color: var(--color-danger);
}
.field__input {
  flex: 1;
  min-width: 0;
  height: var(--touch-target);
  background: transparent;
  border: 0;
  outline: 0;
}
.field__suffix {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
.field__msg {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}
.field__msg--error {
  color: var(--color-danger);
}
</style>
