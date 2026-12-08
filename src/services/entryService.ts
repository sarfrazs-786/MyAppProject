import {
  Timestamp,
  deleteDoc,
  doc,
  getDocs,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore'

import { db } from '@/firebase'
import type { Entry, Food, LogInput, Loggable, MealType } from '@/types'
import { entryToLoggable, foodToLoggable, scaleNutrition } from '@/utils/nutrition'

import {
  entriesCollection,
  entryDoc,
  foodDoc,
  optionalNumber,
  optionalString,
  settleLocally,
  toDate,
} from './firestoreHelpers'

function mapEntry(id: string, data: DocumentData): Entry {
  return {
    id,
    date: String(data.date ?? ''),
    meal: data.meal as MealType,
    foodId: optionalString(data.foodId),
    foodName: typeof data.foodName === 'string' ? data.foodName : '',
    servingSize: typeof data.servingSize === 'number' ? data.servingSize : 1,
    servingUnit: typeof data.servingUnit === 'string' ? data.servingUnit : '',
    calories: typeof data.caloriesPerServing === 'number' ? data.caloriesPerServing : 0,
    protein: optionalNumber(data.proteinPerServing),
    carbs: optionalNumber(data.carbsPerServing),
    fat: optionalNumber(data.fatPerServing),
    servings: typeof data.servings === 'number' ? data.servings : 1,
    totalCalories: typeof data.totalCalories === 'number' ? data.totalCalories : 0,
    totalProtein: optionalNumber(data.totalProtein),
    totalCarbs: optionalNumber(data.totalCarbs),
    totalFat: optionalNumber(data.totalFat),
    createdAt: toDate(data.createdAt),
  }
}

/** Firestore fields for an entry: a snapshot of the item plus the scaled totals. */
function entryFields(item: Loggable, input: LogInput) {
  const total = scaleNutrition(item, input.servings)
  return {
    date: input.date,
    meal: input.meal,
    foodName: item.name,
    servingSize: item.servingSize,
    servingUnit: item.servingUnit,
    caloriesPerServing: item.calories,
    proteinPerServing: item.protein,
    carbsPerServing: item.carbs,
    fatPerServing: item.fat,
    servings: input.servings,
    totalCalories: total.calories,
    totalProtein: total.protein,
    totalCarbs: total.carbs,
    totalFat: total.fat,
  }
}

export function subscribeEntriesForDate(
  uid: string,
  date: string,
  onData: (entries: Entry[]) => void,
  onError: (error: unknown) => void,
): () => void {
  // Single equality filter: no composite index needed. Sorting happens client-side.
  return onSnapshot(
    query(entriesCollection(uid), where('date', '==', date)),
    (snap) => onData(snap.docs.map((d) => mapEntry(d.id, d.data({ serverTimestamps: 'estimate' })))),
    onError,
  )
}

/** Logs a food: writes the entry and bumps the food's recent/frequent counters atomically. */
export async function addEntryFromFood(uid: string, food: Food, input: LogInput): Promise<string> {
  const ref = doc(entriesCollection(uid))
  const batch = writeBatch(db)
  batch.set(ref, {
    ...entryFields(foodToLoggable(food), input),
    foodId: food.id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  batch.update(foodDoc(uid, food.id), {
    useCount: increment(1),
    lastUsedAt: serverTimestamp(),
  })
  await settleLocally(batch.commit())
  return ref.id
}

/** Changes servings/meal/date. The nutrition snapshot on the entry is kept as logged. */
export async function updateEntry(uid: string, entry: Entry, input: LogInput): Promise<void> {
  await settleLocally(
    updateDoc(entryDoc(uid, entry.id), {
      ...entryFields(entryToLoggable(entry), input),
      updatedAt: serverTimestamp(),
    }),
  )
}

export function deleteEntry(uid: string, entryId: string): Promise<void> {
  return settleLocally(deleteDoc(entryDoc(uid, entryId)))
}

/** Re-creates a deleted entry with its original id (used by "Undo"). */
export async function restoreEntry(uid: string, entry: Entry): Promise<void> {
  await settleLocally(
    setDoc(entryDoc(uid, entry.id), {
      ...entryFields(entryToLoggable(entry), entry),
      ...(entry.foodId ? { foodId: entry.foodId } : {}),
      createdAt: Timestamp.fromDate(entry.createdAt),
      updatedAt: serverTimestamp(),
    }),
  )
}

export async function getEntriesForMeal(
  uid: string,
  date: string,
  meal: MealType,
): Promise<Entry[]> {
  const snap = await getDocs(query(entriesCollection(uid), where('date', '==', date)))
  return snap.docs.map((d) => mapEntry(d.id, d.data())).filter((e) => e.meal === meal)
}

/** Entries on or after `startDate`. A range on one field needs no composite index. */
export async function getEntriesSince(uid: string, startDate: string): Promise<Entry[]> {
  const snap = await getDocs(query(entriesCollection(uid), where('date', '>=', startDate)))
  return snap.docs.map((d) => mapEntry(d.id, d.data()))
}

/** Copies entries (with their logged nutrition) onto another date/meal. */
export async function copyEntries(
  uid: string,
  entries: readonly Entry[],
  target: { date: string; meal: MealType },
): Promise<number> {
  if (entries.length === 0) return 0
  const batch = writeBatch(db)
  for (const e of entries) {
    batch.set(doc(entriesCollection(uid)), {
      ...entryFields(entryToLoggable(e), { servings: e.servings, ...target }),
      ...(e.foodId ? { foodId: e.foodId } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }
  await settleLocally(batch.commit())
  return entries.length
}


