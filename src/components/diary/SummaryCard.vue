<script setup lang="ts">
import { computed } from 'vue'

import BaseProgressRing from '@/components/ui/BaseProgressRing.vue'
import { activityShortLabel } from '@/constants/body'
import type { ActivityLevel, NutritionTotals } from '@/types'
import { formatGrams, formatKcal } from '@/utils/format'
import { goalStatus, remainingCalories } from '@/utils/nutrition'

import MacroPill from './MacroPill.vue'

const props = defineProps<{ goal: number; totals: NutritionTotals; activityLevel?: ActivityLevel }>()

const status = computed(() => goalStatus(props.goal, props.totals.calories))
const remaining = computed(() => remainingCalories(props.goal, props.totals.calories))
const remainingLabel = computed(() => (remaining.value >= 0 ? 'remaining' : 'over'))
</script>

<template>
  <section class="card" aria-label="Daily summary">
    <div class="hero">
      <BaseProgressRing
        class="hero__ring"
        :value="totals.calories"
        :max="goal"
        :status="status"
        label="Calories toward daily goal"
      >
        <span class="ring__value">{{ formatKcal(Math.abs(remaining)) }}</span>
        <span class="ring__label">{{ remainingLabel }}</span>
      </BaseProgressRing>
      <dl class="stats">
        <div>
          <dt>Goal</dt>
          <dd>{{ formatKcal(goal) }}</dd>
          <dd v-if="activityLevel" class="stats__activity" :aria-label="`Activity level: ${activityShortLabel(activityLevel)}`">
            {{ activityShortLabel(activityLevel) }}
          </dd>
        </div>
        <div><dt>Food</dt><dd>{{ formatKcal(totals.calories) }}</dd></div>
      </dl>
    </div>
    <dl class="macros">
      <MacroPill label="Carbs" :value="formatGrams(totals.carbs)" tone="carbs" />
      <MacroPill label="Fat" :value="formatGrams(totals.fat)" tone="fat" />
      <MacroPill label="Protein" :value="formatGrams(totals.protein)" tone="protein" />
    </dl>
  </section>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.hero {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-4);
  background: var(--gradient-hero);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-raised);
  color: var(--hero-text);
}
/* The ring is generic UI; the hero recolours it through custom properties. */
.hero__ring {
  --ring-track: var(--hero-ring-track);
  --ring-fill: var(--hero-ring-fill);
  --ring-warning: var(--hero-warning);
  --ring-danger: var(--hero-danger);
}
.ring__value {
  font-size: var(--font-size-xl);
  font-weight: 800;
  line-height: 1.1;
}
.ring__label {
  color: var(--hero-text-muted);
  font-size: var(--font-size-sm);
}
.stats {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
}
.stats dt {
  color: var(--hero-text-muted);
  font-size: var(--font-size-sm);
}
.stats dd {
  margin: 0;
  font-size: var(--font-size-lg);
  font-weight: 800;
}
.stats .stats__activity {
  display: inline-block;
  margin-top: var(--space-1);
  padding: 0 var(--space-2);
  background: var(--hero-surface);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  font-weight: 700;
}
.macros {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
  margin: 0;
}
</style>
