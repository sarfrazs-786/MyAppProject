import {
  EmailAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth'

import { auth } from '@/firebase'
import type { AuthUser } from '@/types'

function toAuthUser(user: User): AuthUser {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? '',
    emailVerified: user.emailVerified,
    hasPassword: user.providerData.some((p) => p.providerId === 'password'),
  }
}

function requireUser(): User {
  const user = auth.currentUser
  if (!user) throw new Error('Not signed in')
  return user
}

export function observeAuth(callback: (user: AuthUser | null) => void): () => void {
  return onAuthStateChanged(auth, (user) => callback(user ? toAuthUser(user) : null))
}

export async function signUpWithEmail(email: string, password: string): Promise<AuthUser> {
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password)
  try {
    await sendEmailVerification(user)
  } catch {
    // Verification email is best-effort; the account already exists.
  }
  return toAuthUser(user)
}

export async function signInWithEmail(email: string, password: string): Promise<AuthUser> {
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password)
  return toAuthUser(user)
}

export async function signInWithGoogle(): Promise<AuthUser> {
  const { user } = await signInWithPopup(auth, new GoogleAuthProvider())
  return toAuthUser(user)
}

export function sendPasswordReset(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, email.trim())
}

export function resendVerificationEmail(): Promise<void> {
  return sendEmailVerification(requireUser())
}

export function logOut(): Promise<void> {
  return signOut(auth)
}

/** Confirms identity before sensitive actions. Password users pass their password. */
export async function reauthenticate(password?: string): Promise<void> {
  const user = requireUser()
  if (password !== undefined) {
    if (!user.email) throw new Error('Account has no email')
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password))
  } else {
    await reauthenticateWithPopup(user, new GoogleAuthProvider())
  }
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await reauthenticate(currentPassword)
  await updatePassword(requireUser(), newPassword)
}

export function deleteCurrentUser(): Promise<void> {
  return deleteUser(requireUser())
}
