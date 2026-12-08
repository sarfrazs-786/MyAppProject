<script setup lang="ts">
import { computed } from 'vue'

import BaseProgressRing from '@/components/ui/BaseProgressRing.vue'
import { formatDateLabel } from '@/utils/date'
import { formatKcal } from '@/utils/format'
import { goalStatus } from '@/utils/nutrition'

const props = defineProps<{ date: string; calories: number; goal: number }>()
defineEmits<{ select: [] }>()

const label = computed(() => formatDateLabel(props.date))
const hasFood = computed(() => props.calories > 0)
const status = computed(() => goalStatus(props.goal, props.calories))
</script>

<template>
  <li class="row">
    <button class="row__button" type="button" @click="$emit('select')">
      <BaseProgressRing
        size="sm"
        :value="calories"
        :max="goal"
        :status="status"
        :label="`${label}: calories toward daily goal`"
      />
      <span class="row__day">{{ label }}</span>
      <span class="row__kcal" :class="{ 'row__kcal--empty': !hasFood }">
        {{ hasFood ? `${formatKcal(calories)} kcal` : 'Nothing logged' }}
      </span>
    </button>
  </li>
</template>

<style scoped>
.row {
  border-bottom: 1px solid var(--color-border);
}
.row__button {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  min-height: 3.5rem;
  padding: var(--space-2) var(--space-4);
  background: transparent;
  border: 0;
  text-align: left;
}
.row__day {
  flex: 1;
  font-weight: 600;
}
.row__kcal {
  font-weight: 700;
}
.row__kcal--empty {
  color: var(--color-text-muted);
  font-weight: 400;
}
</style>
