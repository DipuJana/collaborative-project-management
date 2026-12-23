import { useCallback, useState } from 'react'
import {
  login as loginService,
  register as registerService,
} from './auth.service'
import { clearToken, getToken } from '../../services/apiClient'
import type { LoginCredentials, RegisterCredentials, User } from './auth.types'
import { AuthContext } from './useAuth'

// ─── Shape ───────────────────────────────────────────────────────────────────

type AuthState =
  | { status: 'loading' }
  | { status: 'authenticated'; user: User }
  | { status: 'unauthenticated' }

function getInitialAuthState(): AuthState {
  // If there's a token in sessionStorage alongside the cached user,
  // restore the authenticated session immediately without an effect.
  const token = getToken()
  const raw = sessionStorage.getItem('projectflow_user')

  if (token && raw) {
    try {
      const user = JSON.parse(raw) as User
      return { status: 'authenticated', user }
    } catch {
      // malformed — fall through to unauthenticated
    }
  }

  return { status: 'unauthenticated' }
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(getInitialAuthState)

  // ── login ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (credentials: LoginCredentials) => {
    // loginService saves the token and returns the User
    const user = await loginService(credentials)
    sessionStorage.setItem('projectflow_user', JSON.stringify(user))
    setState({ status: 'authenticated', user })
  }, [])

  // ── register ───────────────────────────────────────────────────────────────
  const register = useCallback(async (credentials: RegisterCredentials): Promise<User> => {
    // registerService does NOT log the user in automatically — the UI will
    // redirect to /login after success so the user can enter their password.
    const user = await registerService(credentials)
    return user
  }, [])

  // ── logout ─────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    clearToken()
    sessionStorage.removeItem('projectflow_user')
    setState({ status: 'unauthenticated' })
  }, [])

  // ── derived flags ──────────────────────────────────────────────────────────
  const isLoading = state.status === 'loading'
  const isAuthenticated = state.status === 'authenticated'
  const user = state.status === 'authenticated' ? state.user : null

  return (
    <AuthContext.Provider value={{ isLoading, isAuthenticated, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
