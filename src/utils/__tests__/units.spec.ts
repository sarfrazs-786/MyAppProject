import { describe, expect, it } from 'vitest'

import { cmToFeetInches, feetInchesToCm } from '@/utils/units'

describe('feetInchesToCm', () => {
  it('converts using 2.54 cm per inch', () => {
    expect(feetInchesToCm({ feet: 5, inches: 0 })).toBeCloseTo(152.4)
    expect(feetInchesToCm({ feet: 5, inches: 10 })).toBeCloseTo(177.8)
    expect(feetInchesToCm({ feet: 0, inches: 1 })).toBeCloseTo(2.54)
  })
})

describe('cmToFeetInches', () => {
  it('converts a typical height', () => {
    expect(cmToFeetInches(177.8)).toEqual({ feet: 5, inches: 10 })
  })

  it('rounds inches to one decimal place', () => {
    const { feet, inches } = cmToFeetInches(170)
    expect(feet).toBe(5)
    expect(inches).toBe(6.9)
  })

  it('carries a rounded 12" into the next foot', () => {
    // 182.85 cm = 71.99 in, which rounds to 72.0 in -> 6'0".
    expect(cmToFeetInches(182.85)).toEqual({ feet: 6, inches: 0 })
  })

  it('round-trips whole-inch heights', () => {
    for (const feet of [4, 5, 6]) {
      for (const inches of [0, 3, 11]) {
        expect(cmToFeetInches(feetInchesToCm({ feet, inches }))).toEqual({ feet, inches })
      }
    }
  })
})
