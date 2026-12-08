<script setup lang="ts">
import { computed } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import type { MealDef } from '@/constants/meals'
import type { Entry } from '@/types'
import { formatKcal } from '@/utils/format'

import EntryRow from './EntryRow.vue'

const props = defineProps<{ meal: MealDef; entries: readonly Entry[]; copying?: boolean }>()

defineEmits<{ select: [entry: Entry]; delete: [entry: Entry]; copy: [] }>()

const subtotal = computed(() => props.entries.reduce((sum, e) => sum + e.totalCalories, 0))
</script>

<template>
  <section class="meal" :aria-label="meal.label">
    <header class="meal__header">
      <h2 class="meal__title">{{ meal.label }}</h2>
      <span class="meal__subtotal">{{ formatKcal(subtotal) }} kcal</span>
    </header>
    <ul v-if="entries.length">
      <EntryRow
        v-for="entry in entries"
        :key="entry.id"
        :entry="entry"
        @select="$emit('select', entry)"
        @delete="$emit('delete', entry)"
      />
    </ul>
    <div class="meal__actions">
      <BaseButton v-if="!entries.length" variant="ghost" :loading="copying" @click="$emit('copy')">
        Copy from previous day
      </BaseButton>
    </div>
  </section>
</template>

<style scoped>
.meal {
  padding: var(--space-3) var(--space-4) var(--space-1);
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
}
.meal__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: var(--space-1);
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--color-border);
}
.meal__title {
  font-size: var(--font-size-md);
}
.meal__subtotal {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}
.meal__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin-left: calc(var(--space-4) * -1);
}
</style>
