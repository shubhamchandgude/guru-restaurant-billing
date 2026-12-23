import { useState, type FormEvent } from 'react'
import { signInWithDemoCredentials } from '../auth'

type LoginScreenProps = {
  onLogin: () => void
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    try {
      if (!signInWithDemoCredentials(email, password)) {
        setError('Email or password is incorrect. Check the demo credentials and try again.')
        return
      }

      onLogin()
    } catch (storageError) {
      console.error('Could not start the demo session in this browser.', storageError)
      setError('This browser could not save the demo session. Check its storage settings and try again.')
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand-panel">
          <div className="login-brand-mark" aria-hidden="true">G</div>
          <p className="login-kicker">GURU RESTAURANT</p>
          <h1>Good food.<br />Smooth service.</h1>
          <p className="login-brand-copy">
            Your service counter, menu, orders, and daily sales in one place.
          </p>
          <div className="login-brand-footer">
            <span className="login-brand-dot" />
            Restaurant billing workspace
          </div>
        </div>

        <div className="login-form-panel">
          <p className="login-kicker">WELCOME BACK</p>
          <h2 id="login-title">Sign in to your account</h2>
          <p className="login-intro">Enter the demo credentials to open the restaurant workspace.</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="name@example.com"
              required
            />

            <label htmlFor="login-password">Password</label>
            <div className="login-password-field">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword(value => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {error && <p className="login-error" role="alert">{error}</p>}

            <button type="submit" className="login-submit">Sign in</button>
          </form>

          <p className="login-disclaimer">Demo-only sign-in. Do not use personal or production credentials.</p>
        </div>
      </section>
    </main>
  )
}
