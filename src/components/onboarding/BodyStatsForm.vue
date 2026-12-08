<script setup lang="ts">
import { ref } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import {
  ACTIVITY_LEVELS,
  MAX_AGE,
  MAX_HEIGHT_CM,
  MAX_HEIGHT_FEET,
  MAX_WEIGHT_LB,
  MIN_AGE,
  MIN_HEIGHT_CM,
  MIN_HEIGHT_FEET,
  MIN_WEIGHT_LB,
  SEX_OPTIONS,
} from '@/constants/body'
import type { ActivityLevel, BodyStats, Sex } from '@/types'
import { cmToFeetInches, feetInchesToCm } from '@/utils/units'
import { parseNumber, validateNumberRange } from '@/utils/validators'

const props = defineProps<{ initial?: BodyStats }>()
const emit = defineEmits<{ submit: [stats: BodyStats] }>()

const initialHeight = props.initial ? cmToFeetInches(props.initial.heightCm) : null

const sex = ref<Sex>(props.initial?.sex ?? 'female')
const age = ref(props.initial ? String(props.initial.age) : '')
const feet = ref(initialHeight ? String(initialHeight.feet) : '')
const inches = ref(initialHeight ? String(initialHeight.inches) : '0')
const weight = ref(props.initial ? String(props.initial.weightLb) : '')
const activity = ref<ActivityLevel>(props.initial?.activityLevel ?? 'light')
const touched = ref(false)

const rule = (raw: string, label: string, min: number, max: number) =>
  touched.value ? validateNumberRange(raw, label, { min, max }) : null

const feetError = () => rule(feet.value, 'Feet', MIN_HEIGHT_FEET, MAX_HEIGHT_FEET)
const inchesError = () => rule(inches.value, 'Inches', 0, 11.9)

function onSubmit(): void {
  touched.value = true
  const ageValue = parseNumber(age.value)
  const feetValue = parseNumber(feet.value)
  const inchesValue = parseNumber(inches.value)
  const weightValue = parseNumber(weight.value)
  const isValid =
    rule(age.value, 'Age', MIN_AGE, MAX_AGE) === null &&
    feetError() === null &&
    inchesError() === null &&
    rule(weight.value, 'Weight', MIN_WEIGHT_LB, MAX_WEIGHT_LB) === null
  if (!isValid || ageValue === null || feetValue === null || inchesValue === null || weightValue === null) {
    return
  }
  const heightCm = feetInchesToCm({ feet: feetValue, inches: inchesValue })
  if (heightCm < MIN_HEIGHT_CM || heightCm > MAX_HEIGHT_CM) return
  emit('submit', {
    sex: sex.value,
    age: Math.round(ageValue),
    heightCm: Math.round(heightCm * 10) / 10,
    weightLb: weightValue,
    activityLevel: activity.value,
  })
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <slot name="before" />
    <BaseSelect v-model="sex" label="Gender" :options="SEX_OPTIONS" />
    <BaseInput
      v-model="age"
      label="Age"
      inputmode="numeric"
      suffix="years"
      :error="rule(age, 'Age', MIN_AGE, MAX_AGE)"
    />
    <fieldset class="height">
      <legend class="height__legend">Height</legend>
      <BaseInput v-model="feet" label="Feet" inputmode="numeric" suffix="ft" :error="feetError()" />
      <BaseInput v-model="inches" label="Inches" inputmode="decimal" suffix="in" :error="inchesError()" />
    </fieldset>
    <BaseInput
      v-model="weight"
      label="Current weight"
      inputmode="decimal"
      suffix="lb"
      :error="rule(weight, 'Weight', MIN_WEIGHT_LB, MAX_WEIGHT_LB)"
    />
    <BaseSelect v-model="activity" label="Activity level" :options="ACTIVITY_LEVELS" />
    <BaseButton type="submit" block>Continue</BaseButton>
    <slot name="after" />
  </form>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.height {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
  min-width: 0;
  padding: 0;
  border: 0;
}
.height__legend {
  grid-column: 1 / -1;
  margin-bottom: var(--space-1);
  padding: 0;
  font-size: var(--font-size-sm);
  font-weight: 600;
}
</style>
