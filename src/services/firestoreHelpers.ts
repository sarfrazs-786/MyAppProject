import { Timestamp, collection, doc } from 'firebase/firestore'

import { db } from '@/firebase'

export function userDoc(uid: string) {
  return doc(db, 'users', uid)
}

export function foodsCollection(uid: string) {
  return collection(db, 'users', uid, 'foods')
}

export function foodDoc(uid: string, foodId: string) {
  return doc(db, 'users', uid, 'foods', foodId)
}

export function entriesCollection(uid: string) {
  return collection(db, 'users', uid, 'entries')
}

export function entryDoc(uid: string, entryId: string) {
  return doc(db, 'users', uid, 'entries', entryId)
}

/**
 * With offline persistence a write promise only settles once the server acknowledges it,
 * so awaiting it directly would hang the UI while offline. This resolves as soon as the
 * write is accepted locally (or after `waitMs`), and still rejects on fast failures such
 * as permission errors.
 */
export function settleLocally(write: Promise<unknown>, waitMs = 1500): Promise<void> {
  write.catch(() => {}) // a late rejection after the timeout must not go unhandled
  return Promise.race([
    write.then(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, waitMs)),
  ])
}

/** Reads a Firestore timestamp-ish value as a Date (pending server timestamps become "now"). */
export function toDate(value: unknown): Date {
  return value instanceof Timestamp ? value.toDate() : new Date()
}

export function toDateOrNull(value: unknown): Date | null {
  return value instanceof Timestamp ? value.toDate() : null
}

export function optionalNumber(value: unknown): number | undefined {
  return typeof value === 'number' ? value : undefined
}

export function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined
}
