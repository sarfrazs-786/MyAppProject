/** Whole kilocalories for display. */
export function formatKcal(value: number): string {
  return Math.round(value).toLocaleString()
}

/** Up to `maxDecimals` decimals, trailing zeros trimmed (0.50 -> "0.5"). */
export function formatNumber(value: number, maxDecimals = 2): string {
  return Number(value.toFixed(maxDecimals)).toLocaleString(undefined, {
    maximumFractionDigits: maxDecimals,
  })
}

export function formatGrams(value: number): string {
  return `${formatNumber(value, 1)} g`
}

export function formatServing(size: number, unit: string): string {
  return `${formatNumber(size)} ${unit}`.trim()
}

export function formatServings(servings: number): string {
  return `${formatNumber(servings)} ${servings === 1 ? 'serving' : 'servings'}`
}
