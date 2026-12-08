import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { useDebouncedRef } from '@/composables/useDebouncedRef'

describe('useDebouncedRef', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts with the source value', () => {
    const scope = effectScope()
    const debounced = scope.run(() => useDebouncedRef(ref('start')))!
    expect(debounced.value).toBe('start')
    scope.stop()
  })

  it('updates only after the source has been still for the delay', async () => {
    const scope = effectScope()
    const source = ref('a')
    const debounced = scope.run(() => useDebouncedRef(source, 200))!

    source.value = 'b'
    await nextTick()
    vi.advanceTimersByTime(199)
    expect(debounced.value).toBe('a')

    vi.advanceTimersByTime(1)
    expect(debounced.value).toBe('b')
    scope.stop()
  })

  it('restarts the wait on every change and keeps only the last value', async () => {
    const scope = effectScope()
    const source = ref('')
    const debounced = scope.run(() => useDebouncedRef(source, 200))!

    for (const value of ['c', 'ch', 'chi']) {
      source.value = value
      await nextTick()
      vi.advanceTimersByTime(150)
    }
    expect(debounced.value).toBe('')

    vi.advanceTimersByTime(50)
    expect(debounced.value).toBe('chi')
    scope.stop()
  })

  it('defaults to a 200ms delay', async () => {
    const scope = effectScope()
    const source = ref(0)
    const debounced = scope.run(() => useDebouncedRef(source))!
    source.value = 1
    await nextTick()
    vi.advanceTimersByTime(199)
    expect(debounced.value).toBe(0)
    vi.advanceTimersByTime(1)
    expect(debounced.value).toBe(1)
    scope.stop()
  })

  it('cancels a pending update when its scope is disposed', async () => {
    const scope = effectScope()
    const source = ref('a')
    const debounced = scope.run(() => useDebouncedRef(source, 200))!

    source.value = 'b'
    await nextTick()
    scope.stop()
    vi.advanceTimersByTime(1000)
    expect(debounced.value).toBe('a')
  })
})
