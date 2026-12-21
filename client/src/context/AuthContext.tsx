import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useTheme } from '../hooks/useTheme'
import {
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/apiClient'
import {
  fetchCurrentUser,
  loginWithCredentials,
  registerCandidate,
} from '../services/authApi'
import type { ApiUser } from '../types/api'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }: { children: ReactNode }) {
  const { isDark, toggleTheme } = useTheme()
  const [user, setUser] = useState<ApiUser | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredToken()))
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
      toastTimerRef.current = null
    }, 3000)
  }, [])

  const logout = useCallback(() => {
    setStoredToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setStoredToken(null)
      setUser(null)
      showToast('Your session has expired. Please sign in again.')
    })
    return () => {
      setUnauthorizedHandler(null)
    }
  }, [showToast])

  useEffect(() => {
    const token = getStoredToken()
    if (!token) {
      return
    }

    let cancelled = false
    fetchCurrentUser()
      .then((data) => {
        if (!cancelled) {
          setUser(data.user)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStoredToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<ApiUser> => {
    const data = await loginWithCredentials({ email, password })
    setStoredToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<ApiUser> => {
      const data = await registerCandidate({ name, email, password })
      setStoredToken(data.token)
      setUser(data.user)
      return data.user
    },
    [],
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isDark,
        toastMessage,
        toggleTheme,
        showToast,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
