import {
  deleteDoc,
  doc,
  setDoc,
  deleteField,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore'

import type { Food, FoodInput } from '@/types'

import {
  foodDoc,
  foodsCollection,
  optionalNumber,
  optionalString,
  settleLocally,
  toDate,
  toDateOrNull,
} from './firestoreHelpers'

function mapFood(id: string, data: DocumentData): Food {
  const name = typeof data.name === 'string' ? data.name : ''
  return {
    id,
    name,
    nameLower: typeof data.nameLower === 'string' ? data.nameLower : name.toLowerCase(),
    brand: optionalString(data.brand),
    servingSize: typeof data.servingSize === 'number' ? data.servingSize : 1,
    servingUnit: typeof data.servingUnit === 'string' ? data.servingUnit : 'serving',
    calories: typeof data.calories === 'number' ? data.calories : 0,
    protein: optionalNumber(data.protein),
    carbs: optionalNumber(data.carbs),
    fat: optionalNumber(data.fat),
    notes: optionalString(data.notes),
    useCount: typeof data.useCount === 'number' ? data.useCount : 0,
    lastUsedAt: toDateOrNull(data.lastUsedAt),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  }
}

function toFields(input: FoodInput) {
  const name = input.name.trim()
  return {
    name,
    nameLower: name.toLowerCase(),
    brand: input.brand?.trim() || undefined,
    servingSize: input.servingSize,
    servingUnit: input.servingUnit.trim(),
    calories: input.calories,
    protein: input.protein,
    carbs: input.carbs,
    fat: input.fat,
    notes: input.notes?.trim() || undefined,
  }
}

/** Live list of the user's foods (the whole library; filtering happens in memory). */
export function subscribeFoods(
  uid: string,
  onData: (foods: Food[]) => void,
  onError: (error: unknown) => void,
): () => void {
  return onSnapshot(
    foodsCollection(uid),
    { includeMetadataChanges: false },
    (snap) => onData(snap.docs.map((d) => mapFood(d.id, d.data({ serverTimestamps: 'estimate' })))),
    onError,
  )
}

export async function createFood(uid: string, input: FoodInput): Promise<string> {
  const ref = doc(foodsCollection(uid))
  await settleLocally(
    setDoc(ref, {
      ...toFields(input),
      useCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  )
  return ref.id
}

export async function updateFood(uid: string, foodId: string, input: FoodInput): Promise<void> {
  const fields = toFields(input)
  // updateDoc ignores undefined, so clear removed optional fields explicitly.
  await settleLocally(updateDoc(foodDoc(uid, foodId), {
    ...fields,
    brand: fields.brand ?? deleteField(),
    notes: fields.notes ?? deleteField(),
    protein: fields.protein ?? deleteField(),
    carbs: fields.carbs ?? deleteField(),
    fat: fields.fat ?? deleteField(),
    updatedAt: serverTimestamp(),
  }))
}

export function deleteFood(uid: string, foodId: string): Promise<void> {
  return settleLocally(deleteDoc(foodDoc(uid, foodId)))
}

