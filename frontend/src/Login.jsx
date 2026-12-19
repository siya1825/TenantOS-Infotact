
import { useState } from 'react'
import { useTheme } from './context/ThemeContext.jsx'
import './Login.css'

function Login({ tenantName = 'Your Organization' }) {
  const { theme } = useTheme()

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [rememberMe, setRememberMe] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    const email = e.target.email.value.trim()
    const password = e.target.password.value

    if (!email || !password) {
      setError('Please fill all fields')
      return
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email)) {
      setError('Please enter a valid email address')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setError('Authentication is not connected yet.')
  }

  return (
    <div className="login-container">
      <div className="login-box">

        {theme.logo && (
          <img
            src={theme.logo}
            alt={`${tenantName} logo`}
            className="tenant-logo"
          />
        )}

        <h1 style={{ color: theme.primaryColor }}>
          TenantOS
        </h1>

        <h2>Welcome Back</h2>
        <p>{tenantName} Login</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="Enter your email"
            required
          />

          <label htmlFor="password">Password</label>

          <div className="password-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              name="password"
              placeholder="Enter your password"
              required
            />

            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <div className="login-options">
            <label className="remember-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember Me
            </label>

            <button
              type="button"
              className="forgot-password"
              onClick={() => setError('Forgot Password is not connected yet.')}
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            className="login-button"
            style={{
              background: theme.primaryColor,
            }}
          >
            Login
          </button>

          {error && (
            <p className="form-message" role="status">
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  )
}

export default Login
