import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { MEALS } from '@/constants/meals'
import * as entryService from '@/services/entryService'
import type { Entry, Food, LogInput, MealType } from '@/types'
import { addDays, todayKey } from '@/utils/date'
import { friendlyError } from '@/utils/errors'
import { sumEntries } from '@/utils/nutrition'

export const useDiaryStore = defineStore('diary', () => {
  const uid = ref<string | null>(null)
  const date = ref(todayKey())
  const entries = ref<Entry[]>([])
  const loading = ref(true)
  const error = ref<string | null>(null)
  let unsubscribe: (() => void) | null = null

  const totals = computed(() => sumEntries(entries.value))

  const byMeal = computed(() => {
    const groups = {} as Record<MealType, Entry[]>
    for (const meal of MEALS) {
      groups[meal.type] = entries.value
        .filter((e) => e.meal === meal.type)
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    }
    return groups
  })

  function subscribe(): void {
    unsubscribe?.()
    unsubscribe = null
    if (!uid.value) return
    loading.value = true
    unsubscribe = entryService.subscribeEntriesForDate(
      uid.value,
      date.value,
      (list) => {
        entries.value = list
        loading.value = false
        error.value = null
      },
      (e) => {
        error.value = friendlyError(e)
        loading.value = false
      },
    )
  }

  function start(userId: string): void {
    uid.value = userId
    date.value = todayKey()
    subscribe()
  }

  function stop(): void {
    unsubscribe?.()
    unsubscribe = null
    uid.value = null
    entries.value = []
    loading.value = true
    error.value = null
  }

  function setDate(next: string): void {
    if (next === date.value) return
    date.value = next
    entries.value = []
    subscribe()
  }

  function requireUid(): string {
    if (!uid.value) throw new Error('Not signed in')
    return uid.value
  }

  /** Logs a food to any date/meal; returns the new entry id. */
  const addFromFood = (food: Food, input: LogInput) =>
    entryService.addEntryFromFood(requireUid(), food, input)

  const updateEntry = (entry: Entry, input: LogInput) =>
    entryService.updateEntry(requireUid(), entry, input)

  const removeEntry = (entryId: string) => entryService.deleteEntry(requireUid(), entryId)

  const restoreEntry = (entry: Entry) => entryService.restoreEntry(requireUid(), entry)

  /** Copies a meal from the day before the viewed date. Returns how many items were copied. */
  async function copyMealFromPreviousDay(meal: MealType): Promise<number> {
    const userId = requireUid()
    const source = await entryService.getEntriesForMeal(userId, addDays(date.value, -1), meal)
    return entryService.copyEntries(userId, source, { date: date.value, meal })
  }

  /** Calories per day for the last `days` days, newest first (days with no food included). */
  async function loadHistory(days: number): Promise<{ date: string; calories: number }[]> {
    const today = todayKey()
    const start = addDays(today, -(days - 1))
    const list = await entryService.getEntriesSince(requireUid(), start)
    const byDay = new Map<string, number>()
    for (const e of list) byDay.set(e.date, (byDay.get(e.date) ?? 0) + e.totalCalories)
    return Array.from({ length: days }, (_, i) => {
      const day = addDays(today, -i)
      return { date: day, calories: byDay.get(day) ?? 0 }
    })
  }

  return {
    loadHistory,
    date,
    entries,
    loading,
    error,
    totals,
    byMeal,
    start,
    stop,
    setDate,
    addFromFood,
    updateEntry,
    removeEntry,
    restoreEntry,
    copyMealFromPreviousDay,
  }
})
