<script setup lang="ts">
import { ref } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { MAX_CALORIE_GOAL, MAX_NAME_LENGTH, MIN_CALORIE_GOAL } from '@/constants/limits'
import type { UserProfile } from '@/types'
import { parseNumber, validateNumberRange } from '@/utils/validators'

const props = defineProps<{ profile: UserProfile; saving?: boolean }>()
const emit = defineEmits<{ save: [patch: { displayName: string; calorieGoal: number }] }>()

const name = ref(props.profile.displayName)
const goal = ref(String(props.profile.calorieGoal))
const touched = ref(false)

const goalError = () =>
  touched.value
    ? validateNumberRange(goal.value, 'Daily goal', { min: MIN_CALORIE_GOAL, max: MAX_CALORIE_GOAL })
    : null

function onSubmit(): void {
  touched.value = true
  const calorieGoal = parseNumber(goal.value)
  if (goalError() !== null || calorieGoal === null) return
  emit('save', { displayName: name.value.trim(), calorieGoal })
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <BaseInput v-model="name" label="Name" autocomplete="name" :maxlength="MAX_NAME_LENGTH" />
    <p class="readonly"><span class="readonly__label">Email</span>{{ profile.email }}</p>
    <BaseInput
      v-model="goal"
      label="Daily calorie goal"
      inputmode="decimal"
      suffix="kcal"
      hint="Applies to every day, including past days."
      :error="goalError()"
    />
    <BaseButton type="submit" :loading="saving">Save changes</BaseButton>
  </form>
</template>

<style scoped>
.readonly {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  overflow-wrap: anywhere;
}
.readonly__label {
  font-size: var(--font-size-sm);
  font-weight: 600;
}
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
</style>
