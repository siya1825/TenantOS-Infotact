
import { useState } from 'react'
import { useTheme } from './context/ThemeContext.jsx'
import './Login.css'

function Login({ tenantName = 'Your Organization' }) {
  const { theme } = useTheme()

  const [darkMode, setDarkMode] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)

  const toggleTheme = () => {
    setDarkMode(!darkMode)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    const email = e.target.email.value.trim()
    const password = e.target.password.value

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!email || !password) {
      setError('Please fill all fields')
      return
    }

    if (!emailPattern.test(email)) {
      setError('Please enter a valid email address')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    try {
      setLoading(true)

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        setError(data.message || 'Login failed. Please try again.')
        return
      }

      if (!data.token) {
        setError('Authentication token was not received.')
        return
      }

      // Store token according to Remember Me selection
      localStorage.removeItem('token')
      sessionStorage.removeItem('token')

      const storage = rememberMe ? localStorage : sessionStorage

      storage.setItem('token', data.token)
      storage.setItem('user', JSON.stringify(data.user))

      setSuccess(`Welcome back, ${data.user.name}!`)
      e.target.reset()
    } catch (err) {
      console.error('Login error:', err)
      setError('Unable to connect to server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className={`login-container ${darkMode ? 'dark-mode' : ''}`}
      style={{ '--tenant-color': theme.primaryColor }}
    >
      <button
        type="button"
        className="theme-toggle"
        onClick={toggleTheme}
      >
        {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
      </button>

      <div className="login-layout">

        {/* Left Branding Section */}
        <section className="brand-panel">

          <div className="brand-top">
            {theme.logo && (
              <img
                src={theme.logo}
                alt={`${tenantName} logo`}
                className="tenant-logo"
              />
            )}

            <span className="brand-name">TenantOS</span>
          </div>

          <div className="brand-content">
            <span className="brand-tag">SMART WORKSPACE PLATFORM</span>

            <h1>
              One workspace.
              <br />
              Endless possibilities.
            </h1>

            <p>
              Manage your organization with a smarter,
              simpler and more connected workspace.
            </p>

            <div className="brand-features">
              <div className="feature-item">
                <span className="feature-icon">✓</span>
                Secure tenant management
              </div>

              <div className="feature-item">
                <span className="feature-icon">✓</span>
                Personalized workspace
              </div>

              <div className="feature-item">
                <span className="feature-icon">✓</span>
                One platform, better productivity
              </div>
            </div>
          </div>

          <div className="brand-footer">
            © 2026 TenantOS. All rights reserved.
          </div>
        </section>

        {/* Right Login Section */}
        <section className="login-panel">

          <div className="login-card">

            <div className="mobile-brand">
              <span>TenantOS</span>
            </div>

            <div className="login-heading">
              <span className="welcome-tag">WELCOME BACK</span>

              <h2>Sign in to your account</h2>

              <p>
                Access your {tenantName} workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label htmlFor="email">Email address</label>

                <div className="input-wrapper">
                  <span className="input-icon">✉</span>

                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="name@company.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>

                <div className="input-wrapper">
                  <span className="input-icon">⌑</span>

                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="login-options">
                <label className="remember-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="forgot-password"
                  onClick={() => {
                    setError('Password reset is not connected yet.')
                    setSuccess('')
                  }}
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign in'}
                <span>→</span>
              </button>

              {error && (
                <p className="form-message" role="alert">
                  {error}
                </p>
              )}

              {success && (
                <p className="form-message" role="status">
                  {success}
                </p>
              )}

            </form>

            <div className="security-note">
              <span>♢</span>
              Your workspace access is protected.
            </div>

          </div>

          <p className="login-bottom">
            Powered by <strong>TenantOS</strong>
          </p>

        </section>
      </div>
    </div>
  )
}

export default Login
