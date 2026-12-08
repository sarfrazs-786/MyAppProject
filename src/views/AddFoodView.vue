<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import LogFoodSheet from '@/components/diary/LogFoodSheet.vue'
import FoodSearchList from '@/components/food/FoodSearchList.vue'
import PageHeader from '@/components/layout/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import { useDebouncedRef } from '@/composables/useDebouncedRef'
import { useToast } from '@/composables/useToast'
import { MEAL_OPTIONS, defaultMealForNow, isMealType, mealLabel } from '@/constants/meals'
import { ROUTES } from '@/constants/routes'
import { useDiaryStore } from '@/stores/diary'
import { useFoodsStore } from '@/stores/foods'
import type { Food, LogInput, MealType } from '@/types'
import { isValidDateKey } from '@/utils/date'
import { friendlyError } from '@/utils/errors'
import { foodToLoggable } from '@/utils/nutrition'

type Tab = 'recent' | 'frequent' | 'all'
const TABS: { id: Tab; label: string }[] = [
  { id: 'recent', label: 'Recent' },
  { id: 'frequent', label: 'Frequent' },
  { id: 'all', label: 'My log foods' },
]

const route = useRoute()
const router = useRouter()
const diary = useDiaryStore()
const foods = useFoodsStore()
const toast = useToast()

const queryMeal = route.query.meal
const queryDate = route.query.date
const meal = ref<MealType>(isMealType(queryMeal) ? queryMeal : defaultMealForNow())
const date = ref(isValidDateKey(queryDate) ? queryDate : diary.date)

const search = ref('')
const debouncedSearch = useDebouncedRef(search, 150)
const tab = ref<Tab>('recent')

const selected = ref<Food | null>(null)
const sheetOpen = ref(false)
const saving = ref(false)

const isSearching = computed(() => debouncedSearch.value.trim() !== '')
const visibleFoods = computed(() => {
  if (isSearching.value) return foods.search(debouncedSearch.value)
  return { recent: foods.recent, frequent: foods.frequent, all: foods.all }[tab.value]
})
const emptyTitle = computed(() =>
  tab.value === 'all' ? 'No foods yet' : `Nothing ${tab.value} yet`,
)
const sheetInitial = computed<LogInput>(() => ({ servings: 1, meal: meal.value, date: date.value }))

// Pick the food to preselect when returning from the create/edit screen (?log=<id>).
watch(
  () => [foods.loaded, route.query.log] as const,
  ([loaded, logId]) => {
    if (!loaded || typeof logId !== 'string') return
    const food = foods.getById(logId)
    if (food) openSheet(food)
    void router.replace({ query: { ...route.query, log: undefined } })
  },
  { immediate: true },
)

function openSheet(food: Food): void {
  selected.value = food
  sheetOpen.value = true
}

async function quickAdd(food: Food): Promise<void> {
  try {
    const entryId = await diary.addFromFood(food, { servings: 1, meal: meal.value, date: date.value })
    toast.success(`Added ${food.name} to ${mealLabel(meal.value)}`, {
      actionLabel: 'Undo',
      onAction: () => {
        diary.removeEntry(entryId).catch((e: unknown) => toast.error(friendlyError(e)))
      },
    })
  } catch (e) {
    toast.error(friendlyError(e))
  }
}

async function submitSheet(input: LogInput): Promise<void> {
  if (!selected.value) return
  saving.value = true
  try {
    await diary.addFromFood(selected.value, input)
    sheetOpen.value = false
    toast.success(`Added ${selected.value.name} to ${mealLabel(input.meal)}`)
    diary.setDate(input.date)
    await router.push({ name: ROUTES.DIARY })
  } catch (e) {
    toast.error(friendlyError(e))
  } finally {
    saving.value = false
  }
}

function createFood(name: string): void {
  void router.push({
    name: ROUTES.FOOD_NEW,
    query: { name: name || undefined, from: 'add', meal: meal.value, date: date.value },
  })
}

function editSelectedFood(): void {
  if (!selected.value) return
  sheetOpen.value = false
  void router.push({
    name: ROUTES.FOOD_EDIT,
    params: { id: selected.value.id },
    query: { from: 'add', meal: meal.value, date: date.value },
  })
}
</script>

<template>
  <div class="page">
    <PageHeader title="Log food" show-back @back="router.push({ name: ROUTES.DIARY })">
      <BaseButton variant="ghost" @click="createFood('')">+ New</BaseButton>
    </PageHeader>

    <div class="page__target">
      <BaseSelect v-model="meal" label="Meal" :options="MEAL_OPTIONS" />
      <BaseInput v-model="date" label="Date" type="date" />
    </div>

    <BaseInput v-model="search" label="Search your foods" type="search" placeholder="e.g. banana" autofocus />

    <div v-if="!isSearching" class="tabs" role="tablist">
      <button
        v-for="t in TABS"
        :key="t.id"
        class="tabs__tab"
        :class="{ 'tabs__tab--active': tab === t.id }"
        type="button"
        role="tab"
        :aria-selected="tab === t.id"
        @click="tab = t.id"
      >
        {{ t.label }}
      </button>
    </div>

    <BaseSkeleton v-if="!foods.loaded" :count="5" />
    <FoodSearchList
      v-else
      :foods="visibleFoods"
      :query="debouncedSearch.trim()"
      :empty-title="emptyTitle"
      empty-description="Foods you log will show up here."
      @select="openSheet"
      @create="createFood"
    >
      <template #actions="{ food }">
        <BaseButton variant="ghost" :aria-label="`Add 1 serving of ${food.name}`" @click="quickAdd(food)">+</BaseButton>
      </template>
    </FoodSearchList>

    <LogFoodSheet
      v-model="sheetOpen"
      mode="add"
      :item="selected ? foodToLoggable(selected) : null"
      :initial="sheetInitial"
      :submitting="saving"
      can-edit-food
      @submit="submitSheet"
      @edit-food="editSelectedFood"
    />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: var(--space-2) var(--space-4) var(--space-6);
}
.page__target {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}
.tabs {
  display: flex;
  gap: var(--space-1);
  padding: var(--space-1);
  background: var(--color-surface-2);
  border-radius: var(--radius-md);
}
.tabs__tab {
  flex: 1;
  min-height: var(--touch-target);
  background: transparent;
  border: 0;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-weight: 600;
}
.tabs__tab--active {
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-card);
}
</style>
