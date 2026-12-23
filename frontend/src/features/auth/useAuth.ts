import { createContext, useContext } from 'react'
import type { LoginCredentials, RegisterCredentials, User } from './auth.types'

export type AuthContextValue = {
  /** True while the initial token check is in flight */
  isLoading: boolean
  isAuthenticated: boolean
  user: User | null
  login: (credentials: LoginCredentials) => Promise<void>
  register: (credentials: RegisterCredentials) => Promise<User>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return ctx
}
