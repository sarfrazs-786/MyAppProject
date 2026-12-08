<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseStepper from '@/components/ui/BaseStepper.vue'
import { MAX_SERVINGS } from '@/constants/limits'
import { MEAL_OPTIONS } from '@/constants/meals'
import type { LogInput, Loggable, MealType } from '@/types'
import { isValidDateKey } from '@/utils/date'
import { formatGrams, formatKcal, formatServing } from '@/utils/format'
import { scaleNutrition } from '@/utils/nutrition'

const open = defineModel<boolean>({ required: true })

const props = defineProps<{
  item: Loggable | null
  initial: LogInput
  mode: 'add' | 'edit'
  submitting?: boolean
  canEditFood?: boolean
}>()

const emit = defineEmits<{ submit: [input: LogInput]; editFood: [] }>()

const servings = ref(props.initial.servings)
const meal = ref<MealType>(props.initial.meal)
const date = ref(props.initial.date)

// Start fresh each time the sheet opens. (Not on every prop change: the parent's
// `initial` object may be re-created on re-render, which would wipe what the user typed.)
watch(open, (isOpen) => {
  if (!isOpen) return
  servings.value = props.initial.servings
  meal.value = props.initial.meal
  date.value = props.initial.date
})

const servingsError = computed(() => {
  const n = servings.value
  if (!Number.isFinite(n) || n <= 0) return 'Enter a number greater than 0.'
  if (n > MAX_SERVINGS) return `Use ${MAX_SERVINGS} servings or fewer.`
  if (Math.abs(n * 100 - Math.round(n * 100)) > 1e-6) return 'Use up to 2 decimals.'
  return null
})
const canSubmit = computed(() => servingsError.value === null && isValidDateKey(date.value))
const preview = computed(() =>
  props.item && Number.isFinite(servings.value) ? scaleNutrition(props.item, servings.value) : null,
)

function onSubmit(): void {
  if (!canSubmit.value) return
  emit('submit', { servings: servings.value, meal: meal.value, date: date.value })
}
</script>

<template>
  <BaseModal v-model="open" variant="sheet" :title="item?.name ?? 'Log food'">
    <div v-if="item" class="sheet">
      <p class="sheet__serving">1 serving = {{ formatServing(item.servingSize, item.servingUnit) }} · {{ formatKcal(item.calories) }} kcal</p>
      <BaseStepper v-model="servings" label="Servings" :error="servingsError" />
      <div class="sheet__pair">
        <BaseSelect v-model="meal" label="Meal" :options="MEAL_OPTIONS" />
        <BaseInput v-model="date" label="Date" type="date" />
      </div>
      <dl v-if="preview" class="sheet__preview">
        <div><dt>Calories</dt><dd>{{ formatKcal(preview.calories) }}</dd></div>
        <div v-if="preview.protein !== undefined"><dt>Protein</dt><dd>{{ formatGrams(preview.protein) }}</dd></div>
        <div v-if="preview.carbs !== undefined"><dt>Carbs</dt><dd>{{ formatGrams(preview.carbs) }}</dd></div>
        <div v-if="preview.fat !== undefined"><dt>Fat</dt><dd>{{ formatGrams(preview.fat) }}</dd></div>
      </dl>
    </div>
    <template #footer>
      <div class="sheet__actions">
        <BaseButton v-if="canEditFood" variant="ghost" @click="$emit('editFood')">Edit food</BaseButton>
        <BaseButton :disabled="!canSubmit" :loading="submitting" @click="onSubmit">
          {{ mode === 'add' ? 'Add to diary' : 'Save changes' }}
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
.sheet {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.sheet__serving {
  color: var(--color-text-muted);
}
.sheet__pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}
.sheet__preview {
  display: flex;
  justify-content: space-between;
  margin: 0;
  padding: var(--space-3);
  background: var(--color-surface-2);
  border-radius: var(--radius-md);
  text-align: center;
}
.sheet__preview dt {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}
.sheet__preview dd {
  margin: 0;
  font-weight: 700;
}
.sheet__actions {
  display: flex;
  gap: var(--space-3);
  justify-content: flex-end;
}
</style>
