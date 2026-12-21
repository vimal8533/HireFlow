import { createContext } from 'react'
import type { ApiUser } from '../types/api'

export interface AuthContextValue {
  user: ApiUser | null
  isLoading: boolean
  isDark: boolean
  toastMessage: string | null
  toggleTheme: () => void
  showToast: (message: string) => void
  login: (email: string, password: string) => Promise<ApiUser>
  register: (name: string, email: string, password: string) => Promise<ApiUser>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
