export const DEMO_CREDENTIALS = {
  email: 'evaluator@guru-demo.com',
  password: 'GuruDemo2026!',
} as const

const SESSION_KEY = 'guru-demo-session-email'

export function isDemoSessionActive() {
  return sessionStorage.getItem(SESSION_KEY) === DEMO_CREDENTIALS.email
}

export function signInWithDemoCredentials(email: string, password: string) {
  const isValid =
    email.trim().toLowerCase() === DEMO_CREDENTIALS.email &&
    password === DEMO_CREDENTIALS.password

  if (!isValid) return false

  sessionStorage.setItem(SESSION_KEY, DEMO_CREDENTIALS.email)
  return true
}

export function signOutFromDemoSession() {
  sessionStorage.removeItem(SESSION_KEY)
}
