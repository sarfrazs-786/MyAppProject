<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import FoodSearchList from '@/components/food/FoodSearchList.vue'
import PageHeader from '@/components/layout/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseConfirmDialog from '@/components/ui/BaseConfirmDialog.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import { useDebouncedRef } from '@/composables/useDebouncedRef'
import { useToast } from '@/composables/useToast'
import { ROUTES } from '@/constants/routes'
import { sortFoods, useFoodsStore, type FoodSort } from '@/stores/foods'
import type { Food } from '@/types'
import { friendlyError } from '@/utils/errors'

const SORT_OPTIONS: { value: FoodSort; label: string }[] = [
  { value: 'name', label: 'A–Z' },
  { value: 'recent', label: 'Recently used' },
  { value: 'frequent', label: 'Most used' },
]

const foods = useFoodsStore()
const router = useRouter()
const toast = useToast()

const search = ref('')
const debouncedSearch = useDebouncedRef(search, 150)
const sort = ref<FoodSort>('name')

const visibleFoods = computed(() => sortFoods(foods.search(debouncedSearch.value), sort.value))

const pendingDelete = ref<Food | null>(null)
const confirmOpen = ref(false)
const deleting = ref(false)

function edit(food: Food): void {
  void router.push({ name: ROUTES.FOOD_EDIT, params: { id: food.id } })
}

function create(name = ''): void {
  void router.push({ name: ROUTES.FOOD_NEW, query: { name: name || undefined } })
}

function askDelete(food: Food): void {
  pendingDelete.value = food
  confirmOpen.value = true
}

async function confirmDelete(): Promise<void> {
  const food = pendingDelete.value
  if (!food) return
  deleting.value = true
  try {
    await foods.deleteFood(food.id)
    confirmOpen.value = false
    toast.success(`Deleted ${food.name}`)
  } catch (e) {
    toast.error(friendlyError(e))
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="page">
    <PageHeader title="My log foods">
      <BaseButton @click="create()">+ New food</BaseButton>
    </PageHeader>

    <BaseInput v-model="search" label="Search" type="search" placeholder="Search your foods" />
    <BaseSelect v-model="sort" label="Sort by" :options="SORT_OPTIONS" />

    <p v-if="foods.error" class="page__error" role="alert">{{ foods.error }}</p>
    <BaseSkeleton v-if="!foods.loaded" :count="6" />
    <FoodSearchList
      v-else
      :foods="visibleFoods"
      :query="debouncedSearch.trim()"
      empty-title="Your food library is empty"
      empty-description="Foods you create are saved here so you can log them again any day."
      @select="edit"
      @create="create"
    >
      <template #actions="{ food }">
        <BaseButton variant="ghost" :aria-label="`Delete ${food.name}`" @click="askDelete(food)">🗑</BaseButton>
      </template>
    </FoodSearchList>

    <BaseConfirmDialog
      v-model="confirmOpen"
      title="Delete food?"
      :message="`“${pendingDelete?.name ?? ''}” will be removed from your library. Past diary entries keep their numbers.`"
      confirm-label="Delete"
      danger
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-top: var(--space-2);
}
.page__error {
  color: var(--color-danger);
}
</style>
