
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react'

import { fetchTenantDetails } from '../services/tenantService'

const ThemeContext = createContext(null)

const defaultTheme = {
  primaryColor: '#2563eb',
  primaryHover: '#1d4ed8',
  backgroundColor: '#ffffff',
  textColor: '#1f2937',
  secondaryColor: '#ffffff',
  logo: '',
  companyName: '',
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(defaultTheme)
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

        setTheme({
          primaryColor:
            data.branding?.primaryColor || defaultTheme.primaryColor,
          primaryHover: defaultTheme.primaryHover,
          secondaryColor:
            data.branding?.secondaryColor || defaultTheme.secondaryColor,
          backgroundColor: defaultTheme.backgroundColor,
          textColor: defaultTheme.textColor,
          logo: data.branding?.logoUrl || '',
          companyName: data.organizationName || '',
        })
      } catch (err) {
        setError(err.message || 'Unable to fetch tenant details')
      } finally {
        setLoading(false)
      }
    }

    loadTenant()
  }, [])

  useEffect(() => {
    const root = document.documentElement

    root.style.setProperty('--primary-color', theme.primaryColor)
    root.style.setProperty('--secondary-color', theme.secondaryColor)
    root.style.setProperty('--primary-hover', theme.primaryHover)
    root.style.setProperty('--tenant-bg', theme.backgroundColor)
    root.style.setProperty('--tenant-text', theme.textColor)
  }, [theme])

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
