import {
  getDocs,
  getDoc,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type DocumentData,
  type QuerySnapshot,
} from 'firebase/firestore'

import { DEFAULT_CALORIE_GOAL } from '@/constants/limits'
import { db } from '@/firebase'
import { ACTIVITY_LEVELS } from '@/constants/body'
import type { BodyStats, ProfilePatch, UserProfile } from '@/types'

import { entriesCollection, foodsCollection, settleLocally, userDoc } from './firestoreHelpers'

function mapBody(raw: unknown): BodyStats | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined
  const b = raw as Record<string, unknown>
  const level = ACTIVITY_LEVELS.find((a) => a.value === b.activityLevel)
  if (
    (b.sex !== 'female' && b.sex !== 'male') ||
    typeof b.age !== 'number' ||
    typeof b.heightCm !== 'number' ||
    typeof b.weightLb !== 'number' ||
    !level
  ) {
    return undefined
  }
  return { sex: b.sex, age: b.age, heightCm: b.heightCm, weightLb: b.weightLb, activityLevel: level.value }
}

function mapProfile(data: DocumentData): UserProfile {
  return {
    displayName: typeof data.displayName === 'string' ? data.displayName : '',
    email: typeof data.email === 'string' ? data.email : '',
    calorieGoal: typeof data.calorieGoal === 'number' ? data.calorieGoal : DEFAULT_CALORIE_GOAL,
    onboarded: data.onboarded === true,
    body: mapBody(data.body),
    weeklyChangeLb: typeof data.weeklyChangeLb === 'number' ? data.weeklyChangeLb : undefined,
  }
}

export async function getProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(userDoc(uid))
  return snap.exists() ? mapProfile(snap.data()) : null
}

export async function createProfile(
  uid: string,
  seed: { email: string; displayName: string },
): Promise<UserProfile> {
  const profile: UserProfile = {
    displayName: seed.displayName,
    email: seed.email,
    calorieGoal: DEFAULT_CALORIE_GOAL,
    onboarded: false,
  }
  await setDoc(userDoc(uid), {
    ...profile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return profile
}

export async function updateProfile(
  uid: string,
  patch: ProfilePatch,
): Promise<void> {
  await settleLocally(updateDoc(userDoc(uid), { ...patch, updatedAt: serverTimestamp() }))
}

const DELETE_BATCH_SIZE = 400

async function deleteCollection(
  getSnapshot: () => Promise<QuerySnapshot<DocumentData>>,
): Promise<void> {
  for (;;) {
    const snap = await getSnapshot()
    if (snap.empty) return
    const batch = writeBatch(db)
    snap.docs.forEach((d) => batch.delete(d.ref))
    await batch.commit()
  }
}

/** Removes the profile, every food and every entry for this user. */
export async function deleteAllUserData(uid: string): Promise<void> {
  await deleteCollection(() => getDocs(query(entriesCollection(uid), limit(DELETE_BATCH_SIZE))))
  await deleteCollection(() => getDocs(query(foodsCollection(uid), limit(DELETE_BATCH_SIZE))))
  const batch = writeBatch(db)
  batch.delete(userDoc(uid))
  await batch.commit()
}

