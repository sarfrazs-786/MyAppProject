<script setup lang="ts">
import { computed } from 'vue'

import BaseSlider from '@/components/ui/BaseSlider.vue'
import {
  MAX_WEEKLY_CHANGE_LB,
  MIN_SAFE_CALORIES,
  MIN_WEEKLY_CHANGE_LB,
  WEEKLY_CHANGE_STEP_LB,
} from '@/constants/body'
import type { BodyStats } from '@/types'
import { formatKcal } from '@/utils/format'
import { describeWeeklyChange, estimateDailyGoal, maintenanceCalories } from '@/utils/calorieGoal'

const props = defineProps<{ stats: BodyStats }>()
const weeklyChange = defineModel<number>({ required: true })

const estimate = computed(() => estimateDailyGoal(props.stats, weeklyChange.value))
const maintenance = computed(() => maintenanceCalories(props.stats))
const summary = computed(() => describeWeeklyChange(weeklyChange.value))
</script>

<template>
  <section class="planner" aria-label="Daily calorie plan">
    <div class="planner__result" aria-live="polite">
      <span class="planner__value">{{ formatKcal(estimate.calories) }}</span>
      <span class="planner__unit">calories per day</span>
    </div>
    <p class="planner__summary">{{ summary }}</p>
    <BaseSlider
      v-model="weeklyChange"
      label="Weekly goal"
      :min="MIN_WEEKLY_CHANGE_LB"
      :max="MAX_WEEKLY_CHANGE_LB"
      :step="WEEKLY_CHANGE_STEP_LB"
      :value-text="summary"
    >
      <template #start>Lose 2 lb</template>
      <template #end>Gain 2 lb</template>
    </BaseSlider>
    <p class="planner__note">
      Maintaining your weight takes about {{ formatKcal(maintenance) }} calories per day.
    </p>
    <p v-if="estimate.isRaisedToMinimum" class="planner__warning" role="status">
      That pace would go below {{ formatKcal(MIN_SAFE_CALORIES[stats.sex]) }} calories a day, so we
      raised it to a safer minimum. Choose a slower pace for a steadier plan.
    </p>
  </section>
</template>

<style scoped>
.planner {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
}
.planner__result {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.planner__value {
  color: var(--color-primary);
  font-size: calc(var(--font-size-xl) * 1.6);
  font-weight: 700;
  line-height: 1.1;
}
.planner__unit,
.planner__note {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
.planner__summary {
  font-weight: 700;
  text-align: center;
}
.planner__warning {
  padding: var(--space-3);
  background: var(--color-warning-soft);
  border-radius: var(--radius-sm);
  color: var(--color-warning);
  font-size: var(--font-size-sm);
}
</style>
