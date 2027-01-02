
import { createContext, useContext, useState, useCallback } from 'react'

const AuthContext = createContext(null)

const getSavedValue = (key) => {
  const saved =
    localStorage.getItem(key) || sessionStorage.getItem(key)

  if (!saved) return null

  try {
    return key === 'tenantos_token' ? saved : JSON.parse(saved)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => getSavedValue('tenantos_token')
  )

  const [user, setUser] = useState(
    () => getSavedValue('tenantos_user')
  )

  const [organization, setOrganization] = useState(
    () => getSavedValue('tenantos_organization')
  )

  const login = (data, rememberMe = false) => {
    const storage = rememberMe ? localStorage : sessionStorage
    const otherStorage = rememberMe ? sessionStorage : localStorage

    const values = {
      tenantos_token: data.token,
      tenantos_user: JSON.stringify(data.user),
      tenantos_organization: JSON.stringify(data.organization),
    }

    Object.entries(values).forEach(([key, value]) => {
      storage.setItem(key, value)
      otherStorage.removeItem(key)
    })

    setToken(data.token)
    setUser(data.user)
    setOrganization(data.organization)
  }

  const logout = useCallback(() => {
    const keys = [
      'tenantos_token',
      'tenantos_user',
      'tenantos_organization',
    ]

    keys.forEach((key) => {
      localStorage.removeItem(key)
      sessionStorage.removeItem(key)
    })

    setToken(null)
    setUser(null)
    setOrganization(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        organization,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
