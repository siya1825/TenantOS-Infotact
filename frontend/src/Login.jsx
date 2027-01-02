
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from './context/ThemeContext.jsx'
import { useAuth } from './context/AuthContext.jsx'
import { loginUser } from './services/authService.js'
import './Login.css'

function Login({ tenantName = 'Your Organization' }) {
  const navigate = useNavigate()
  const { login } = useAuth()

  const {
    theme,
    loading: tenantLoading,
    error: tenantError,
  } = useTheme()

  const organizationName = theme.companyName || tenantName

  const [darkMode, setDarkMode] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const toggleTheme = () => {
    setDarkMode((previous) => !previous)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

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

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    try {
      setIsSubmitting(true)

      const data = await loginUser(email, password)

      login(data, rememberMe)
      navigate('/dashboard')
    } catch (error) {
      setError(error.message || 'Login failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (tenantLoading) {
    return <p>Loading organization details...</p>
  }

  if (tenantError) {
    return <p>{tenantError}</p>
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
                alt={`${organizationName} logo`}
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
                Access your {organizationName} workspace.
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
                    onClick={() => setShowPassword((previous) => !previous)}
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
                  onClick={() =>
                    setError('Password reset is not connected yet.')
                  }
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                className="login-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'} <span>→</span>
              </button>

              {error && (
                <p className="form-message" role="alert">
                  {error}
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
