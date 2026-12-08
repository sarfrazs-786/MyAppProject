<script setup lang="ts">
import { computed } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import type { UserProfile } from '@/types'
import { describeWeeklyChange } from '@/utils/calorieGoal'
import { formatKcal } from '@/utils/format'
import { cmToFeetInches } from '@/utils/units'

const props = defineProps<{ profile: UserProfile }>()
defineEmits<{ recalculate: [] }>()

const height = computed(() => {
  if (!props.profile.body) return null
  const { feet, inches } = cmToFeetInches(props.profile.body.heightCm)
  return `${feet} ft ${inches} in`
})
const pace = computed(() =>
  props.profile.weeklyChangeLb === undefined ? null : describeWeeklyChange(props.profile.weeklyChangeLb),
)
</script>

<template>
  <section class="plan">
    <h2>Weight &amp; calorie plan</h2>
    <dl v-if="profile.body" class="plan__list">
      <div><dt>Current weight</dt><dd>{{ profile.body.weightLb }} lb</dd></div>
      <div><dt>Height</dt><dd>{{ height }}</dd></div>
      <div v-if="pace"><dt>Weekly goal</dt><dd>{{ pace }}</dd></div>
      <div><dt>Daily calories</dt><dd>{{ formatKcal(profile.calorieGoal) }} kcal</dd></div>
    </dl>
    <p v-else class="plan__hint">
      Add your weight and weekly goal to get a daily calorie target.
    </p>
    <BaseButton variant="secondary" block @click="$emit('recalculate')">
      {{ profile.body ? 'Update weight & recalculate' : 'Set up my calorie plan' }}
    </BaseButton>
  </section>
</template>

<style scoped>
.plan {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
}
.plan__list {
  display: flex;
  flex-direction: column;
  margin: 0;
}
.plan__list div {
  display: flex;
  justify-content: space-between;
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--color-border);
}
.plan__list dt {
  color: var(--color-text-muted);
}
.plan__list dd {
  margin: 0;
  font-weight: 600;
}
.plan__hint {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
</style>
