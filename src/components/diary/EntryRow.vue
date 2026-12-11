<script setup lang="ts">
import type { Entry } from '@/types'
import { formatKcal, formatServing, formatServings } from '@/utils/format'

defineProps<{ entry: Entry }>()
defineEmits<{ select: []; delete: [] }>()
</script>

<template>
  <li class="row">
    <button class="row__main" type="button" @click="$emit('select')">
      <span class="row__name">{{ entry.foodName }}</span>
      <span class="row__meta">
        {{ formatServings(entry.servings) }} × {{ formatServing(entry.servingSize, entry.servingUnit) }}
      </span>
    </button>
    <span class="row__kcal">{{ formatKcal(entry.totalCalories) }}</span>
    <button class="row__delete" type="button" :aria-label="`Remove ${entry.foodName}`" @click="$emit('delete')">
      ✕
    </button>
  </li>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  border-top: 1px dashed var(--color-border);
}
.row__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: var(--touch-target);
  padding: var(--space-2) 0;
  text-align: left;
  background: transparent;
  border: 0;
}
.row__name {
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.row__meta {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
.row__kcal {
  color: var(--color-primary);
  font-weight: 800;
}
.row__delete {
  width: var(--touch-target);
  height: var(--touch-target);
  background: transparent;
  border: 0;
  color: var(--color-text-muted);
}
</style>
