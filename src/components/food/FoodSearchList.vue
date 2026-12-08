<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseEmptyState from '@/components/ui/BaseEmptyState.vue'
import type { Food } from '@/types'

import FoodRow from './FoodRow.vue'

withDefaults(
  defineProps<{
    foods: readonly Food[]
    query?: string
    emptyTitle?: string
    emptyDescription?: string
  }>(),
  { query: '', emptyTitle: 'No foods yet' },
)

defineEmits<{ select: [food: Food]; create: [name: string] }>()
</script>

<template>
  <ul v-if="foods.length" class="list">
    <FoodRow v-for="food in foods" :key="food.id" :food="food" @select="$emit('select', food)">
      <template #actions><slot name="actions" :food="food" /></template>
    </FoodRow>
  </ul>
  <BaseEmptyState
    v-else
    :title="query ? `No match for “${query}”` : emptyTitle"
    :description="query ? 'Add it to your foods so you can reuse it any day.' : emptyDescription"
  >
    <BaseButton @click="$emit('create', query)">
      {{ query ? `Create “${query}”` : 'Create a food' }}
    </BaseButton>
  </BaseEmptyState>
</template>

<style scoped>
.list {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}
.list :deep(li:last-child) {
  border-bottom: 0;
}
</style>
