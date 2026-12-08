<script setup lang="ts">
import { computed } from 'vue'

import BaseProgressRing from '@/components/ui/BaseProgressRing.vue'
import type { NutritionTotals } from '@/types'
import { formatGrams, formatKcal } from '@/utils/format'
import { goalStatus, remainingCalories } from '@/utils/nutrition'

const props = defineProps<{ goal: number; totals: NutritionTotals }>()

const status = computed(() => goalStatus(props.goal, props.totals.calories))
const remaining = computed(() => remainingCalories(props.goal, props.totals.calories))
const remainingLabel = computed(() => (remaining.value >= 0 ? 'remaining' : 'over'))
</script>

<template>
  <section class="card" aria-label="Daily summary">
    <div class="card__top">
      <BaseProgressRing
        :value="totals.calories"
        :max="goal"
        :status="status"
        label="Calories toward daily goal"
      >
        <span class="ring__value" :class="`ring__value--${status}`">{{ formatKcal(Math.abs(remaining)) }}</span>
        <span class="ring__label">{{ remainingLabel }}</span>
      </BaseProgressRing>
      <dl class="stats">
        <div><dt>Goal</dt><dd>{{ formatKcal(goal) }}</dd></div>
        <div><dt>Food</dt><dd>{{ formatKcal(totals.calories) }}</dd></div>
      </dl>
    </div>
    <dl class="macros">
      <div><dt>Carbs</dt><dd class="macros__carbs">{{ formatGrams(totals.carbs) }}</dd></div>
      <div><dt>Fat</dt><dd class="macros__fat">{{ formatGrams(totals.fat) }}</dd></div>
      <div><dt>Protein</dt><dd class="macros__protein">{{ formatGrams(totals.protein) }}</dd></div>
    </dl>
  </section>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
}
.card__top {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: var(--space-4);
}
.ring__value {
  color: var(--color-primary);
  font-size: var(--font-size-xl);
  font-weight: 700;
  line-height: 1.1;
}
.ring__value--near {
  color: var(--color-warning);
}
.ring__value--over {
  color: var(--color-danger);
}
.ring__label {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
.stats {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin: 0;
}
.stats dt {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
.stats dd {
  margin: 0;
  font-size: var(--font-size-lg);
  font-weight: 700;
}
.macros {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
  margin: 0;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
  text-align: center;
}
.macros dt {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}
.macros dd {
  margin: 0;
  font-weight: 700;
}
.macros__protein {
  color: var(--color-protein);
}
.macros__carbs {
  color: var(--color-carbs);
}
.macros__fat {
  color: var(--color-fat);
}
</style>
