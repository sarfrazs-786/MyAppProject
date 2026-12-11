<script setup lang="ts">
import { computed, ref } from 'vue'

import DateNavigator from '@/components/diary/DateNavigator.vue'
import LogFoodSheet from '@/components/diary/LogFoodSheet.vue'
import MealSection from '@/components/diary/MealSection.vue'
import SummaryCard from '@/components/diary/SummaryCard.vue'
import BaseEmptyState from '@/components/ui/BaseEmptyState.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import { useToast } from '@/composables/useToast'
import { DEFAULT_CALORIE_GOAL } from '@/constants/limits'
import { MEALS, mealLabel } from '@/constants/meals'
import { useDiaryStore } from '@/stores/diary'
import { useProfileStore } from '@/stores/profile'
import type { Entry, LogInput, MealType } from '@/types'
import { friendlyError } from '@/utils/errors'
import { entryToLoggable } from '@/utils/nutrition'

const diary = useDiaryStore()
const profileStore = useProfileStore()
const toast = useToast()

const date = computed({ get: () => diary.date, set: (value: string) => diary.setDate(value) })
const goal = computed(() => profileStore.profile?.calorieGoal ?? DEFAULT_CALORIE_GOAL)
const hasEntries = computed(() => diary.entries.length > 0)

const editing = ref<Entry | null>(null)
const sheetOpen = ref(false)
const saving = ref(false)
const copyingMeal = ref<MealType | null>(null)

const sheetItem = computed(() => (editing.value ? entryToLoggable(editing.value) : null))
const sheetInitial = computed<LogInput>(() => ({
  servings: editing.value?.servings ?? 1,
  meal: editing.value?.meal ?? 'breakfast',
  date: editing.value?.date ?? diary.date,
}))

function openEntry(entry: Entry): void {
  editing.value = entry
  sheetOpen.value = true
}

async function saveEntry(input: LogInput): Promise<void> {
  if (!editing.value) return
  saving.value = true
  try {
    await diary.updateEntry(editing.value, input)
    sheetOpen.value = false
    toast.success('Entry updated')
  } catch (e) {
    toast.error(friendlyError(e))
  } finally {
    saving.value = false
  }
}

async function removeEntry(entry: Entry): Promise<void> {
  try {
    await diary.removeEntry(entry.id)
    toast.show(`Removed ${entry.foodName}`, {
      actionLabel: 'Undo',
      onAction: () => {
        diary.restoreEntry(entry).catch((e: unknown) => toast.error(friendlyError(e)))
      },
    })
  } catch (e) {
    toast.error(friendlyError(e))
  }
}

async function copyFromPreviousDay(meal: MealType): Promise<void> {
  copyingMeal.value = meal
  try {
    const count = await diary.copyMealFromPreviousDay(meal)
    if (count === 0) toast.show(`Nothing to copy: no ${mealLabel(meal).toLowerCase()} logged the day before.`)
    else toast.success(`Copied ${count} ${count === 1 ? 'item' : 'items'} to ${mealLabel(meal)}`)
  } catch (e) {
    toast.error(friendlyError(e))
  } finally {
    copyingMeal.value = null
  }
}
</script>

<template>
  <div class="diary">
    <DateNavigator v-model="date" />

    <p v-if="diary.error" class="diary__error" role="alert">{{ diary.error }}</p>

    <template v-if="diary.loading">
      <BaseSkeleton height="9rem" />
      <BaseSkeleton height="6rem" :count="4" />
    </template>
    <template v-else>
      <SummaryCard :goal="goal" :totals="diary.totals" :activity-level="profileStore.profile?.body?.activityLevel" />
      <BaseEmptyState
        v-if="!hasEntries"
        title="Nothing logged yet"
        description="Tap + below to log your first food, or copy a meal from yesterday."
      />
      <MealSection
        v-for="meal in MEALS"
        :key="meal.type"
        :meal="meal"
        :entries="diary.byMeal[meal.type]"
        :copying="copyingMeal === meal.type"
        @select="openEntry"
        @delete="removeEntry"
        @copy="copyFromPreviousDay(meal.type)"
      />
    </template>

    <LogFoodSheet
      v-model="sheetOpen"
      mode="edit"
      :item="sheetItem"
      :initial="sheetInitial"
      :submitting="saving"
      @submit="saveEntry"
    />
  </div>
</template>

<style scoped>
.diary {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-top: var(--space-2);
}
.diary__error {
  padding: var(--space-3);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  border-radius: var(--radius-md);
}
</style>

