export const demoCredentials = {
  email: 'evaluator@guru-demo.com',
  password: 'GuruDemo2026!',
}

const sessionKey = 'guru-demo-authenticated'

export function isDemoSessionActive() {
  return sessionStorage.getItem(sessionKey) === 'true'
}

export function signInWithDemoCredentials(email: string, password: string) {
  const valid = email.trim().toLowerCase() === demoCredentials.email &&
    password === demoCredentials.password

  if (valid) sessionStorage.setItem(sessionKey, 'true')
  return valid
}

export function signOutDemoSession() {
  sessionStorage.removeItem(sessionKey)
}
