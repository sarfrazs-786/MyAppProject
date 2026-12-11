<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseConfirmDialog from '@/components/ui/BaseConfirmDialog.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { MAX_NAME_LENGTH, MAX_NOTES_LENGTH, MAX_NUTRIENT, MAX_UNIT_LENGTH } from '@/constants/limits'
import type { Food, FoodInput } from '@/types'
import { caloriesFromMacros } from '@/utils/nutrition'
import { parseNumber, validateNumberRange, validateRequiredText } from '@/utils/validators'

const props = defineProps<{
  initial?: Food | null
  initialName?: string
  submitting?: boolean
  /** Returns true when another food already has this name. */
  hasDuplicate: (name: string) => boolean
}>()
const emit = defineEmits<{ submit: [input: FoodInput]; cancel: [] }>()

const text = (n: number | undefined) => (n === undefined ? '' : String(n))
const f = props.initial

const name = ref(f?.name ?? props.initialName ?? '')
const brand = ref(f?.brand ?? '')
const servingSize = ref(f ? String(f.servingSize) : '1')
const servingUnit = ref(f?.servingUnit ?? 'serving')
const calories = ref(f ? String(f.calories) : '')
const protein = ref(text(f?.protein))
const carbs = ref(text(f?.carbs))
const fat = ref(text(f?.fat))
const notes = ref(f?.notes ?? '')
const touched = ref(false)
const confirmDuplicate = ref(false)

// Calories follow the macros as they are typed; they stay editable for foods where the label differs.
watch([protein, carbs, fat], () => {
  const kcal = caloriesFromMacros({
    protein: parseNumber(protein.value) ?? undefined,
    carbs: parseNumber(carbs.value) ?? undefined,
    fat: parseNumber(fat.value) ?? undefined,
  })
  if (kcal !== null) calories.value = String(kcal)
})

const nutrient = { min: 0, max: MAX_NUTRIENT, required: false }
const errors = computed(() => ({
  name: validateRequiredText(name.value, 'Name', MAX_NAME_LENGTH),
  servingSize: validateNumberRange(servingSize.value, 'Serving size', { min: 0, max: 100000, minExclusive: true }),
  servingUnit: validateRequiredText(servingUnit.value, 'Unit', MAX_UNIT_LENGTH),
  calories: validateNumberRange(calories.value, 'Calories', { min: 0, max: MAX_NUTRIENT }),
  protein: validateNumberRange(protein.value, 'Protein', nutrient),
  carbs: validateNumberRange(carbs.value, 'Carbs', nutrient),
  fat: validateNumberRange(fat.value, 'Fat', nutrient),
}))
const isValid = computed(() => Object.values(errors.value).every((e) => e === null))
const shown = (key: keyof typeof errors.value) => (touched.value ? errors.value[key] : null)

function emitSubmit(): void {
  emit('submit', {
    name: name.value.trim(),
    brand: brand.value.trim() || undefined,
    servingSize: parseNumber(servingSize.value) ?? 1,
    servingUnit: servingUnit.value.trim(),
    calories: parseNumber(calories.value) ?? 0,
    protein: parseNumber(protein.value) ?? undefined,
    carbs: parseNumber(carbs.value) ?? undefined,
    fat: parseNumber(fat.value) ?? undefined,
    notes: notes.value.trim() || undefined,
  })
}

function onSubmit(): void {
  touched.value = true
  if (!isValid.value) return
  if (props.hasDuplicate(name.value)) confirmDuplicate.value = true
  else emitSubmit()
}

function onConfirmDuplicate(): void {
  confirmDuplicate.value = false
  emitSubmit()
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <BaseInput v-model="name" label="Name" :maxlength="MAX_NAME_LENGTH" :error="shown('name')" />
    <BaseInput v-model="brand" label="Brand (optional)" :maxlength="MAX_NAME_LENGTH" />
    <div class="form__pair">
      <BaseInput v-model="servingSize" label="Serving size" inputmode="decimal" :error="shown('servingSize')" />
      <BaseInput
        v-model="servingUnit"
        label="Unit"
        placeholder="g, ml, cup, piece"
        :maxlength="MAX_UNIT_LENGTH"
        :error="shown('servingUnit')"
      />
    </div>
    <BaseInput v-model="calories" label="Calories per serving" inputmode="decimal" suffix="kcal" hint="Calculated from protein, carbs and fat (4/4/9 kcal per g). You can edit it." :error="shown('calories')" />
    <div class="form__trio">
      <BaseInput v-model="protein" label="Protein" inputmode="decimal" suffix="g" :error="shown('protein')" />
      <BaseInput v-model="carbs" label="Carbs" inputmode="decimal" suffix="g" :error="shown('carbs')" />
      <BaseInput v-model="fat" label="Fat" inputmode="decimal" suffix="g" :error="shown('fat')" />
    </div>
    <BaseInput v-model="notes" label="Notes (optional)" :maxlength="MAX_NOTES_LENGTH" />
    <div class="form__actions">
      <BaseButton variant="secondary" @click="$emit('cancel')">Cancel</BaseButton>
      <BaseButton type="submit" :disabled="touched && !isValid" :loading="submitting">Save food</BaseButton>
    </div>
    <BaseConfirmDialog
      v-model="confirmDuplicate"
      title="Food already exists"
      :message="`You already have “${name.trim()}”. Save anyway?`"
      confirm-label="Save anyway"
      @confirm="onConfirmDuplicate"
    />
  </form>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.form__pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}
.form__trio {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
}
.form__actions {
  display: flex;
  gap: var(--space-3);
  justify-content: flex-end;
  margin-top: var(--space-2);
}
</style>
