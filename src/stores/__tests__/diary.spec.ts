import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import * as entryService from '@/services/entryService'
import { useDiaryStore } from '@/stores/diary'
import type { Entry, Food, LogInput, MealType } from '@/types'

vi.mock('@/services/entryService')

type OnData = (entries: Entry[]) => void
type OnError = (error: unknown) => void

function makeEntry(id: string, overrides: Partial<Entry> = {}): Entry {
  return {
    id,
    date: '2026-12-04',
    meal: 'lunch',
    foodName: id,
    servingSize: 1,
    servingUnit: 'serving',
    servings: 1,
    calories: 100,
    totalCalories: 100,
    createdAt: new Date(2026, 11, 4, 12),
    ...overrides,
  }
}

describe('useDiaryStore', () => {
  let emit: OnData
  let fail: OnError
  const unsubscribe = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 4, 12))
    setActivePinia(createPinia())
    unsubscribe.mockReset()
    vi.mocked(entryService.subscribeEntriesForDate).mockImplementation(
      (_uid, _date, onData, onError) => {
        emit = onData
        fail = onError
        return unsubscribe
      },
    )
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts on today, loading, with no entries', () => {
    const store = useDiaryStore()
    expect(store.date).toBe('2026-12-04')
    expect(store.loading).toBe(true)
    expect(store.entries).toEqual([])
  })

  describe('start / stop', () => {
    it('subscribes to today for the user and stops loading when data arrives', () => {
      const store = useDiaryStore()
      store.start('u1')
      expect(entryService.subscribeEntriesForDate).toHaveBeenCalledWith(
        'u1',
        '2026-12-04',
        expect.any(Function),
        expect.any(Function),
      )
      expect(store.loading).toBe(true)

      emit([makeEntry('a')])
      expect(store.loading).toBe(false)
      expect(store.entries).toHaveLength(1)
    })

    it('resets the viewed day to today on start', () => {
      const store = useDiaryStore()
      store.start('u1')
      store.setDate('2026-11-01')
      store.stop()

      store.start('u1')
      expect(store.date).toBe('2026-12-04')
    })

    it('reports subscription errors with a friendly message', () => {
      const store = useDiaryStore()
      store.start('u1')
      fail({ code: 'unavailable' })
      expect(store.error).toContain('offline')
      expect(store.loading).toBe(false)
    })

    it('stop() unsubscribes and clears state', () => {
      const store = useDiaryStore()
      store.start('u1')
      emit([makeEntry('a')])
      store.stop()

      expect(unsubscribe).toHaveBeenCalledOnce()
      expect(store.entries).toEqual([])
      expect(store.loading).toBe(true)
      expect(store.error).toBeNull()
    })
  })

  describe('setDate', () => {
    it('resubscribes for the new day and clears the old entries', () => {
      const store = useDiaryStore()
      store.start('u1')
      emit([makeEntry('a')])

      store.setDate('2026-12-03')

      expect(unsubscribe).toHaveBeenCalledOnce()
      expect(entryService.subscribeEntriesForDate).toHaveBeenLastCalledWith(
        'u1',
        '2026-12-03',
        expect.any(Function),
        expect.any(Function),
      )
      expect(store.entries).toEqual([])
      expect(store.loading).toBe(true)
    })

    it('does nothing when the date is unchanged', () => {
      const store = useDiaryStore()
      store.start('u1')
      store.setDate('2026-12-04')
      expect(entryService.subscribeEntriesForDate).toHaveBeenCalledTimes(1)
    })

    it('does not subscribe when signed out', () => {
      const store = useDiaryStore()
      store.setDate('2026-12-03')
      expect(entryService.subscribeEntriesForDate).not.toHaveBeenCalled()
    })
  })

  describe('totals / byMeal', () => {
    it('sums calories and macros for the viewed day', () => {
      const store = useDiaryStore()
      store.start('u1')
      emit([
        makeEntry('a', { totalCalories: 300, totalProtein: 20 }),
        makeEntry('b', { totalCalories: 200, totalCarbs: 10 }),
      ])
      expect(store.totals).toEqual({ calories: 500, protein: 20, carbs: 10, fat: 0 })
    })

    it('groups entries by meal, always including every meal, oldest first', () => {
      const store = useDiaryStore()
      store.start('u1')
      emit([
        makeEntry('late-lunch', { meal: 'lunch', createdAt: new Date(2026, 11, 4, 14) }),
        makeEntry('toast', { meal: 'breakfast' }),
        makeEntry('early-lunch', { meal: 'lunch', createdAt: new Date(2026, 11, 4, 12) }),
      ])

      expect(Object.keys(store.byMeal)).toEqual(['breakfast', 'lunch', 'dinner', 'snack'])
      expect(store.byMeal.lunch.map((e) => e.id)).toEqual(['early-lunch', 'late-lunch'])
      expect(store.byMeal.breakfast.map((e) => e.id)).toEqual(['toast'])
      expect(store.byMeal.dinner).toEqual([])
    })
  })

  describe('writes', () => {
    const food = { id: 'f1', name: 'Egg' } as Food
    const input: LogInput = { servings: 2, meal: 'breakfast', date: '2026-12-04' }

    it('delegate to the service with the current uid', async () => {
      vi.mocked(entryService.addEntryFromFood).mockResolvedValue('e1')
      const entry = makeEntry('e1')
      const store = useDiaryStore()
      store.start('u1')

      await expect(store.addFromFood(food, input)).resolves.toBe('e1')
      await store.updateEntry(entry, input)
      await store.removeEntry('e1')
      await store.restoreEntry(entry)

      expect(entryService.addEntryFromFood).toHaveBeenCalledWith('u1', food, input)
      expect(entryService.updateEntry).toHaveBeenCalledWith('u1', entry, input)
      expect(entryService.deleteEntry).toHaveBeenCalledWith('u1', 'e1')
      expect(entryService.restoreEntry).toHaveBeenCalledWith('u1', entry)
    })

    it('throw when signed out', () => {
      const store = useDiaryStore()
      expect(() => store.addFromFood(food, input)).toThrow('Not signed in')
      expect(() => store.removeEntry('e1')).toThrow('Not signed in')
    })
  })

  describe('copyMealFromPreviousDay', () => {
    it('copies the meal from the day before the viewed date onto the viewed date', async () => {
      const source = [makeEntry('a', { meal: 'dinner' })]
      vi.mocked(entryService.getEntriesForMeal).mockResolvedValue(source)
      vi.mocked(entryService.copyEntries).mockResolvedValue(1)
      const store = useDiaryStore()
      store.start('u1')
      store.setDate('2026-12-01')

      const copied = await store.copyMealFromPreviousDay('dinner' as MealType)

      expect(entryService.getEntriesForMeal).toHaveBeenCalledWith('u1', '2026-11-30', 'dinner')
      expect(entryService.copyEntries).toHaveBeenCalledWith('u1', source, {
        date: '2026-12-01',
        meal: 'dinner',
      })
      expect(copied).toBe(1)
    })

    it('requires a signed-in user', async () => {
      await expect(useDiaryStore().copyMealFromPreviousDay('lunch')).rejects.toThrow('Not signed in')
    })
  })

  describe('loadHistory', () => {
    it('returns one row per day, newest first, filling gaps with 0', async () => {
      vi.mocked(entryService.getEntriesSince).mockResolvedValue([
        makeEntry('a', { date: '2026-12-04', totalCalories: 400 }),
        makeEntry('b', { date: '2026-12-04', totalCalories: 100 }),
        makeEntry('c', { date: '2026-12-02', totalCalories: 250 }),
      ])
      const store = useDiaryStore()
      store.start('u1')

      const history = await store.loadHistory(3)

      expect(entryService.getEntriesSince).toHaveBeenCalledWith('u1', '2026-12-02')
      expect(history).toEqual([
        { date: '2026-12-04', calories: 500 },
        { date: '2026-12-03', calories: 0 },
        { date: '2026-12-02', calories: 250 },
      ])
    })

    it('returns zeroes when there are no entries', async () => {
      vi.mocked(entryService.getEntriesSince).mockResolvedValue([])
      const store = useDiaryStore()
      store.start('u1')
      const history = await store.loadHistory(2)
      expect(history.map((d) => d.calories)).toEqual([0, 0])
    })
  })
})
