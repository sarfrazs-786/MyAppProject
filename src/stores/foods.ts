import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { RECENT_FOODS_LIMIT } from '@/constants/limits'
import * as foodService from '@/services/foodService'
import type { Food, FoodInput } from '@/types'
import { friendlyError } from '@/utils/errors'

export type FoodSort = 'name' | 'recent' | 'frequent'

function byName(a: Food, b: Food): number {
  return a.nameLower.localeCompare(b.nameLower)
}

export function sortFoods(foods: readonly Food[], sort: FoodSort): Food[] {
  const list = [...foods]
  if (sort === 'recent') {
    return list.sort((a, b) => (b.lastUsedAt?.getTime() ?? 0) - (a.lastUsedAt?.getTime() ?? 0) || byName(a, b))
  }
  if (sort === 'frequent') return list.sort((a, b) => b.useCount - a.useCount || byName(a, b))
  return list.sort(byName)
}

export const useFoodsStore = defineStore('foods', () => {
  const uid = ref<string | null>(null)
  const foods = ref<Food[]>([])
  const loaded = ref(false)
  const error = ref<string | null>(null)
  let unsubscribe: (() => void) | null = null

  const all = computed(() => sortFoods(foods.value, 'name'))
  const recent = computed(() =>
    sortFoods(foods.value.filter((f) => f.lastUsedAt), 'recent').slice(0, RECENT_FOODS_LIMIT),
  )
  const frequent = computed(() =>
    sortFoods(foods.value.filter((f) => f.useCount > 0), 'frequent').slice(0, RECENT_FOODS_LIMIT),
  )

  function start(userId: string): void {
    stop()
    uid.value = userId
    unsubscribe = foodService.subscribeFoods(
      userId,
      (list) => {
        foods.value = list
        loaded.value = true
        error.value = null
      },
      (e) => {
        error.value = friendlyError(e)
        loaded.value = true
      },
    )
  }

  function stop(): void {
    unsubscribe?.()
    unsubscribe = null
    uid.value = null
    foods.value = []
    loaded.value = false
    error.value = null
  }

  function requireUid(): string {
    if (!uid.value) throw new Error('Not signed in')
    return uid.value
  }

  function getById(id: string): Food | undefined {
    return foods.value.find((f) => f.id === id)
  }

  /** Case-insensitive "contains" match on name and brand. */
  function search(query: string, source: readonly Food[] = all.value): Food[] {
    const q = query.trim().toLowerCase()
    if (!q) return [...source]
    return source.filter((f) => f.nameLower.includes(q) || (f.brand?.toLowerCase().includes(q) ?? false))
  }

  function nameExists(name: string, exceptId?: string): boolean {
    const n = name.trim().toLowerCase()
    return foods.value.some((f) => f.nameLower === n && f.id !== exceptId)
  }

  const createFood = (input: FoodInput) => foodService.createFood(requireUid(), input)
  const updateFood = (id: string, input: FoodInput) => foodService.updateFood(requireUid(), id, input)
  const deleteFood = (id: string) => foodService.deleteFood(requireUid(), id)

  return {
    foods,
    loaded,
    error,
    all,
    recent,
    frequent,
    start,
    stop,
    getById,
    search,
    nameExists,
    createFood,
    updateFood,
    deleteFood,
  }
})
