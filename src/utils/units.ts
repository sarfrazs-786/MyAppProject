const CM_PER_INCH = 2.54
const INCHES_PER_FOOT = 12

export interface FeetInches {
  feet: number
  inches: number
}

export function feetInchesToCm({ feet, inches }: FeetInches): number {
  return (feet * INCHES_PER_FOOT + inches) * CM_PER_INCH
}

/** Inches are rounded to one decimal place; a 12" result carries into the next foot. */
export function cmToFeetInches(cm: number): FeetInches {
  const totalTenths = Math.round((cm / CM_PER_INCH) * 10)
  const totalInches = totalTenths / 10
  const feet = Math.floor(totalInches / INCHES_PER_FOOT)
  const inches = Math.round((totalInches - feet * INCHES_PER_FOOT) * 10) / 10
  return { feet, inches }
}
