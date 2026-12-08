import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useToast } from '@/composables/useToast'

describe('useToast', () => {
  const toast = useToast()

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    // State is module-level and shared, so clear it between tests.
    for (const t of [...toast.toasts.value]) toast.dismiss(t.id)
    vi.useRealTimers()
  })

  it('adds a toast with the info kind by default', () => {
    const id = toast.show('Hello')
    expect(toast.toasts.value).toHaveLength(1)
    expect(toast.toasts.value[0]).toMatchObject({ id, message: 'Hello', kind: 'info' })
  })

  it('gives each toast a unique id', () => {
    const a = toast.show('A')
    const b = toast.show('B')
    expect(a).not.toBe(b)
  })

  it('shares one list between callers', () => {
    toast.show('Shared')
    expect(useToast().toasts.value.map((t) => t.message)).toContain('Shared')
  })

  it('success() and error() set the kind', () => {
    toast.success('Saved')
    toast.error('Failed')
    expect(toast.toasts.value.map((t) => t.kind)).toEqual(['success', 'error'])
  })

  it('dismisses only the requested toast', () => {
    const a = toast.show('A')
    toast.show('B')
    toast.dismiss(a)
    expect(toast.toasts.value.map((t) => t.message)).toEqual(['B'])
  })

  it('auto-dismisses after 4s by default', () => {
    toast.show('Soon gone')
    vi.advanceTimersByTime(3999)
    expect(toast.toasts.value).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(toast.toasts.value).toHaveLength(0)
  })

  it('stays for 6s when it has an action', () => {
    toast.show('Deleted', { actionLabel: 'Undo', onAction: () => {} })
    vi.advanceTimersByTime(5999)
    expect(toast.toasts.value).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(toast.toasts.value).toHaveLength(0)
  })

  it('error toasts stay for 6s', () => {
    toast.error('Nope')
    vi.advanceTimersByTime(5999)
    expect(toast.toasts.value).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(toast.toasts.value).toHaveLength(0)
  })

  it('honours a custom duration', () => {
    toast.show('Quick', { duration: 500 })
    vi.advanceTimersByTime(500)
    expect(toast.toasts.value).toHaveLength(0)
  })

  it('keeps the action label and callback on the toast', () => {
    const onAction = vi.fn()
    toast.success('Entry removed', { actionLabel: 'Undo', onAction })
    const [first] = toast.toasts.value
    expect(first?.actionLabel).toBe('Undo')
    first?.onAction?.()
    expect(onAction).toHaveBeenCalledOnce()
  })

  it('only the matching timer removes a toast, not a later one with a different id', () => {
    toast.show('First', { duration: 1000 })
    vi.advanceTimersByTime(500)
    toast.show('Second', { duration: 1000 })
    vi.advanceTimersByTime(500)
    expect(toast.toasts.value.map((t) => t.message)).toEqual(['Second'])
  })
})

