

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

        if (!data?.organizationName) {
          throw new Error('Organization name is missing from tenant response')
        }

        setTenant(data)

        setTheme({
          primaryColor: data.primaryColor || defaultTheme.primaryColor,
          primaryHover: data.primaryHover || defaultTheme.primaryHover,
          backgroundColor: data.backgroundColor || defaultTheme.backgroundColor,
          textColor: data.textColor || defaultTheme.textColor,
          logo: data.logo || '',
          companyName: data.organizationName,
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
