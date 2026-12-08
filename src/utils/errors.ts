const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/email-already-in-use': 'An account with this email already exists. Try logging in.',
  'auth/weak-password': 'Choose a stronger password (at least 8 characters).',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network problem. Check your connection and try again.',
  'auth/popup-closed-by-user': 'Sign-in was cancelled.',
  'auth/cancelled-popup-request': 'Sign-in was cancelled.',
  'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups and try again.',
  'auth/requires-recent-login': 'Please confirm your password and try again.',
  'auth/user-disabled': 'This account has been disabled.',
  'permission-denied': "You don't have permission to do that.",
  unavailable: "You appear to be offline. We'll retry when you're back online.",
}

const FALLBACK = 'Something went wrong. Please try again.'

/** Turns any thrown value (incl. Firebase errors) into a message safe to show users. */
export function friendlyError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code: unknown }).code)
    return MESSAGES[code] ?? MESSAGES[code.replace(/^firestore\//, '')] ?? FALLBACK
  }
  return FALLBACK
}

/** Errors that mean "user backed out", which should not surface as failures. */
export function isCancelledError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('code' in error)) return false
  const code = String((error as { code: unknown }).code)
  return code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request'
}
