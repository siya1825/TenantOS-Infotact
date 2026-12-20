
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react'

import { fetchTenantDetails } from '../services/tenantService'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState({
    primaryColor: '#2563eb',
    logo: '',
    companyName: '',
  })

  const [tenant, setTenant] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const hostname = window.location.hostname.toLowerCase()

    const isTenantSubdomain =
      (hostname.endsWith('.localhost') &&
        hostname !== 'localhost') ||
      (hostname.endsWith('.tenantos.com') &&
        hostname !== 'tenantos.com')

    if (!isTenantSubdomain) return

    async function loadTenant() {
      try {
        setLoading(true)
        setError(null)

        const data = await fetchTenantDetails()

        setTenant(data)

        setTheme((prevTheme) => ({
          ...prevTheme,
          companyName: data.organizationName || '',
        }))
      } catch (err) {
        setError(err.message || 'Unable to fetch tenant details')
      } finally {
        setLoading(false)
      }
    }

    loadTenant()
  }, [])

  useEffect(() => {
    document.documentElement.style.setProperty(
      '--primary-color',
      theme.primaryColor
    )
  }, [theme.primaryColor])

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        tenant,
        loading,
        error,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }

  return context
}
