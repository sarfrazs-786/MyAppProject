<script setup lang="ts">
import type { Food } from '@/types'
import { formatKcal, formatServing } from '@/utils/format'

defineProps<{ food: Food }>()
defineEmits<{ select: [] }>()
</script>

<template>
  <li class="row">
    <button class="row__main" type="button" @click="$emit('select')">
      <span class="row__name">{{ food.name }}</span>
      <span class="row__meta">
        <template v-if="food.brand">{{ food.brand }} · </template>{{ formatServing(food.servingSize, food.servingUnit) }}
        · {{ formatKcal(food.calories) }} kcal
      </span>
    </button>
    <div class="row__actions"><slot name="actions" /></div>
  </li>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-2) var(--space-1) 0;
  border-bottom: 1px solid var(--color-border);
}
.row__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: var(--touch-target);
  padding: var(--space-2) var(--space-2);
  text-align: left;
  background: transparent;
  border: 0;
}
.row__name {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.row__meta {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
.row__actions {
  display: flex;
  gap: var(--space-1);
}
</style>
