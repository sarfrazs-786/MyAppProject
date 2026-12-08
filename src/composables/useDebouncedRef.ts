import { onScopeDispose, ref, watch, type Ref } from 'vue'

/** A ref that follows `source` after it has been still for `delayMs`. */
export function useDebouncedRef<T>(source: Ref<T>, delayMs = 200): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: number | undefined

  watch(source, (value) => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      debounced.value = value
    }, delayMs)
  })

  onScopeDispose(() => window.clearTimeout(timer))
  return debounced
}
