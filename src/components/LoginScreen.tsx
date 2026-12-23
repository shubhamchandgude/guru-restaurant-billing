import { useState, type FormEvent } from 'react'
import { demoCredentials } from '../auth'

type LoginScreenProps = {
  onLogin: (email: string, password: string) => boolean
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!onLogin(email, password)) {
      setError('Email or password is incorrect. Use the demo credentials below.')
      return
    }
    setError('')
  }

  const fillDemoCredentials = () => {
    setEmail(demoCredentials.email)
    setPassword(demoCredentials.password)
    setError('')
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
          <span className="login-brand-mark">T</span>
          <span>The Food Point</span>
        </div>
        <p className="login-eyebrow">RESTAURANT POS</p>
        <h1>Welcome back</h1>
        <p className="login-description">Sign in to manage orders, billing, and daily sales.</p>

        <form className="login-form" onSubmit={submit}>
          <label>
            Email address
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="name@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Enter your password"
            />
          </label>
          {error && <p className="login-error" role="alert">{error}</p>}
          <button type="submit" className="login-submit">Sign in</button>
        </form>

        <div className="demo-credentials">
          <div>
            <strong>Evaluator demo access</strong>
            <span>{demoCredentials.email}</span>
            <span>{demoCredentials.password}</span>
          </div>
          <button type="button" onClick={fillDemoCredentials}>Use demo login</button>
        </div>
        <p className="login-disclaimer">Demo account only. Orders and settings are stored in this browser.</p>
      </section>
    </main>
  )
}
