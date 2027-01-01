
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTheme } from './context/ThemeContext'
import { registerUser } from './services/authService'
import './Signup.css'

function Signup({ tenantName = 'Your Organization' }) {
  const navigate = useNavigate()
  const { theme } = useTheme()

  const organizationName = theme.companyName || tenantName

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all fields.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      setSubmitting(true)

      const data = await registerUser(
        name.trim(),
        email.trim(),
        password
      )

      localStorage.removeItem('tenantos_token')
      sessionStorage.removeItem('tenantos_token')
      localStorage.removeItem('tenantos_user')
      sessionStorage.removeItem('tenantos_user')

      localStorage.setItem('tenantos_token', data.token)
      localStorage.setItem('tenantos_user', JSON.stringify(data.user))

      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Registration failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="signup-page">
      <section className="signup-card">
        <h1>Create your account</h1>
        <p>Join {organizationName} on TenantOS.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="signup-name">Full Name</label>
          <input
            id="signup-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter your name"
            autoComplete="name"
          />

          <label htmlFor="signup-email">Email Address</label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            autoComplete="email"
          />

          <label htmlFor="signup-password">Password</label>
          <input
            id="signup-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />

          <label htmlFor="signup-confirm-password">Confirm Password</label>
          <input
            id="signup-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Re-enter your password"
            autoComplete="new-password"
          />

          {error && <p className="signup-error" role="alert">{error}</p>}

          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="signup-login-link">
          Already have an account? <Link to="/">Sign in</Link>
        </p>
      </section>
    </main>
  )
}

export default Signup
