import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService'
import { TOKEN_KEY } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)))

  useEffect(() => {
    let active = true
    if (!token) {
      setUser(null)
      setLoading(false)
      return undefined
    }
    setLoading(true)
    authService
      .me()
      .then((res) => {
        if (active) setUser(res.data.user)
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem(TOKEN_KEY)
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  useEffect(() => {
    const handleLogout = () => {
      setToken(null)
      setUser(null)
      setLoading(false)
    }
    window.addEventListener('auth:logout', handleLogout)
    return () => window.removeEventListener('auth:logout', handleLogout)
  }, [])

  const login = useCallback(async (payload) => {
    const res = await authService.login(payload)
    localStorage.setItem(TOKEN_KEY, res.data.access_token)
    setToken(res.data.access_token)
    setUser(res.data.user)
    setLoading(false)
    return res
  }, [])

  const register = useCallback(async (payload) => {
    const res = await authService.register(payload)
    localStorage.setItem(TOKEN_KEY, res.data.access_token)
    setToken(res.data.access_token)
    setUser(res.data.user)
    setLoading(false)
    return res
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // Token may already be invalid; local cleanup still proceeds.
    } finally {
      localStorage.removeItem(TOKEN_KEY)
      setToken(null)
      setUser(null)
    }
  }, [])

  const refreshUser = useCallback(async () => {
    const res = await authService.me()
    setUser(res.data.user)
    return res.data.user
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(user),
      role: user?.role ?? null,
      login,
      register,
      logout,
      refreshUser,
    }),
    [token, user, loading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus digunakan di dalam AuthProvider')
  return context
}
