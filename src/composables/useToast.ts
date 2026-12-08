import { readonly, ref } from 'vue'

export type ToastKind = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  message: string
  kind: ToastKind
  actionLabel?: string
  onAction?: () => void
}

interface ShowOptions {
  kind?: ToastKind
  actionLabel?: string
  onAction?: () => void
  /** Milliseconds; defaults to 4s (6s when there is an action). */
  duration?: number
}

// Module-level state so every caller shares one toast list.
const toasts = ref<Toast[]>([])
let nextId = 1

function dismiss(id: number): void {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

function show(message: string, options: ShowOptions = {}): number {
  const id = nextId++
  const { kind = 'info', actionLabel, onAction, duration = actionLabel ? 6000 : 4000 } = options
  toasts.value = [...toasts.value, { id, message, kind, actionLabel, onAction }]
  window.setTimeout(() => dismiss(id), duration)
  return id
}

export function useToast() {
  return {
    toasts: readonly(toasts),
    show,
    dismiss,
    success: (message: string, options: Omit<ShowOptions, 'kind'> = {}) =>
      show(message, { ...options, kind: 'success' }),
    error: (message: string) => show(message, { kind: 'error', duration: 6000 }),
  }
}
