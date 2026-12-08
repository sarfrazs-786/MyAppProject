import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { RECENT_FOODS_LIMIT } from '@/constants/limits'
import * as foodService from '@/services/foodService'
import { sortFoods, useFoodsStore } from '@/stores/foods'
import type { Food, FoodInput } from '@/types'

vi.mock('@/services/foodService')

type OnData = (foods: Food[]) => void
type OnError = (error: unknown) => void

function makeFood(name: string, overrides: Partial<Food> = {}): Food {
  return {
    id: name,
    name,
    nameLower: name.toLowerCase(),
    servingSize: 1,
    servingUnit: 'serving',
    calories: 100,
    useCount: 0,
    lastUsedAt: null,
    createdAt: new Date(0),
    updatedAt: new Date(0),
    ...overrides,
  }
}

const INPUT: FoodInput = { name: 'Egg', servingSize: 1, servingUnit: 'each', calories: 70 }

describe('sortFoods', () => {
  const apple = makeFood('Apple', { useCount: 1, lastUsedAt: new Date(2026, 0, 1) })
  const banana = makeFood('banana', { useCount: 5, lastUsedAt: new Date(2026, 0, 3) })
  const cherry = makeFood('Cherry', { useCount: 5, lastUsedAt: null })
  const foods = [cherry, banana, apple]

  it('sorts by name case-insensitively', () => {
    expect(sortFoods(foods, 'name').map((f) => f.name)).toEqual(['Apple', 'banana', 'Cherry'])
  })

  it('sorts by most recently used, never-used last', () => {
    expect(sortFoods(foods, 'recent').map((f) => f.name)).toEqual(['banana', 'Apple', 'Cherry'])
  })

  it('sorts by use count, breaking ties by name', () => {
    expect(sortFoods(foods, 'frequent').map((f) => f.name)).toEqual(['banana', 'Cherry', 'Apple'])
  })

  it('does not mutate its input', () => {
    const copy = [...foods]
    sortFoods(foods, 'name')
    expect(foods).toEqual(copy)
  })
})

describe('useFoodsStore', () => {
  let emit: OnData
  let fail: OnError
  const unsubscribe = vi.fn()

  beforeEach(() => {
    setActivePinia(createPinia())
    unsubscribe.mockReset()
    vi.mocked(foodService.subscribeFoods).mockImplementation((_uid, onData, onError) => {
      emit = onData
      fail = onError
      return unsubscribe
    })
  })

  it('starts empty and not loaded', () => {
    const store = useFoodsStore()
    expect(store.foods).toEqual([])
    expect(store.loaded).toBe(false)
    expect(store.error).toBeNull()
  })

  it('subscribes for the user and exposes data once it arrives', () => {
    const store = useFoodsStore()
    store.start('u1')
    expect(foodService.subscribeFoods).toHaveBeenCalledWith('u1', expect.any(Function), expect.any(Function))

    emit([makeFood('Rice'), makeFood('Apple')])
    expect(store.loaded).toBe(true)
    expect(store.all.map((f) => f.name)).toEqual(['Apple', 'Rice'])
  })

  it('surfaces a friendly message (not the raw code) on subscription errors', () => {
    const store = useFoodsStore()
    store.start('u1')
    fail({ code: 'permission-denied' })
    expect(store.error).toBe("You don't have permission to do that.")
    expect(store.loaded).toBe(true)
  })

  it('clears a previous error when data arrives', () => {
    const store = useFoodsStore()
    store.start('u1')
    fail({ code: 'unavailable' })
    emit([])
    expect(store.error).toBeNull()
  })

  it('unsubscribes the previous listener when started again', () => {
    const store = useFoodsStore()
    store.start('u1')
    store.start('u2')
    expect(unsubscribe).toHaveBeenCalledTimes(1)
  })

  it('stop() unsubscribes and resets all state', () => {
    const store = useFoodsStore()
    store.start('u1')
    emit([makeFood('Rice')])
    store.stop()

    expect(unsubscribe).toHaveBeenCalledOnce()
    expect(store.foods).toEqual([])
    expect(store.loaded).toBe(false)
    expect(store.error).toBeNull()
  })

  it('stop() is safe when never started', () => {
    expect(() => useFoodsStore().stop()).not.toThrow()
  })

  describe('derived lists', () => {
    it('recent only includes foods that were used, newest first', () => {
      const store = useFoodsStore()
      store.start('u1')
      emit([
        makeFood('Old', { lastUsedAt: new Date(2026, 0, 1) }),
        makeFood('Never'),
        makeFood('New', { lastUsedAt: new Date(2026, 0, 5) }),
      ])
      expect(store.recent.map((f) => f.name)).toEqual(['New', 'Old'])
    })

    it('frequent only includes foods with a use count, most used first', () => {
      const store = useFoodsStore()
      store.start('u1')
      emit([makeFood('Few', { useCount: 1 }), makeFood('Unused'), makeFood('Many', { useCount: 9 })])
      expect(store.frequent.map((f) => f.name)).toEqual(['Many', 'Few'])
    })

    it('caps recent and frequent at the configured limit', () => {
      const store = useFoodsStore()
      store.start('u1')
      emit(
        Array.from({ length: RECENT_FOODS_LIMIT + 5 }, (_, i) =>
          makeFood(`Food ${String(i).padStart(2, '0')}`, {
            useCount: i + 1,
            lastUsedAt: new Date(2026, 0, 1, 0, i),
          }),
        ),
      )
      expect(store.recent).toHaveLength(RECENT_FOODS_LIMIT)
      expect(store.frequent).toHaveLength(RECENT_FOODS_LIMIT)
    })
  })

  describe('getById / search / nameExists', () => {
    function seeded() {
      const store = useFoodsStore()
      store.start('u1')
      emit([
        makeFood('Greek Yogurt', { brand: 'Fage' }),
        makeFood('Yoghurt Drink'),
        makeFood('Rice'),
      ])
      return store
    }

    it('finds a food by id', () => {
      const store = seeded()
      expect(store.getById('Rice')?.name).toBe('Rice')
      expect(store.getById('missing')).toBeUndefined()
    })

    it('returns every food for a blank query', () => {
      expect(seeded().search('   ')).toHaveLength(3)
    })

    it('matches names case-insensitively as a substring', () => {
      expect(seeded().search('YOGU').map((f) => f.name)).toEqual(['Greek Yogurt'])
    })

    it('also matches the brand', () => {
      expect(seeded().search('fage').map((f) => f.name)).toEqual(['Greek Yogurt'])
    })

    it('can search within a supplied subset', () => {
      const store = seeded()
      const subset = store.all.filter((f) => f.name === 'Rice')
      expect(store.search('yogurt', subset)).toEqual([])
    })

    it('nameExists ignores case and surrounding whitespace', () => {
      const store = seeded()
      expect(store.nameExists('  rice ')).toBe(true)
      expect(store.nameExists('Pasta')).toBe(false)
    })

    it('nameExists can exclude the food being edited', () => {
      const store = seeded()
      expect(store.nameExists('Rice', 'Rice')).toBe(false)
      expect(store.nameExists('Rice', 'other-id')).toBe(true)
    })
  })

  describe('writes', () => {
    it('delegates with the current uid', async () => {
      vi.mocked(foodService.createFood).mockResolvedValue('new-id')
      const store = useFoodsStore()
      store.start('u1')

      await expect(store.createFood(INPUT)).resolves.toBe('new-id')
      await store.updateFood('f1', INPUT)
      await store.deleteFood('f1')

      expect(foodService.createFood).toHaveBeenCalledWith('u1', INPUT)
      expect(foodService.updateFood).toHaveBeenCalledWith('u1', 'f1', INPUT)
      expect(foodService.deleteFood).toHaveBeenCalledWith('u1', 'f1')
    })

    it('throws before touching the service when signed out', () => {
      const store = useFoodsStore()
      expect(() => store.createFood(INPUT)).toThrow('Not signed in')
      expect(() => store.deleteFood('f1')).toThrow('Not signed in')
      expect(foodService.createFood).not.toHaveBeenCalled()
    })

    it('throws again after stop()', () => {
      const store = useFoodsStore()
      store.start('u1')
      store.stop()
      expect(() => store.updateFood('f1', INPUT)).toThrow('Not signed in')
    })
  })
})
