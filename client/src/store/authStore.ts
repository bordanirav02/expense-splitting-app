import { create } from 'zustand'

export interface AuthUser {
  id: string
  name: string
  email: string
  avatarUrl?: string | null
}

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  setAuth: (user: AuthUser, accessToken: string, refreshToken: string) => void
  setAccessToken: (token: string) => void
  updateUser: (user: Partial<AuthUser>) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: localStorage.getItem('refreshToken'),
  isAuthenticated: false,
  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('refreshToken', refreshToken)
    set({ user, accessToken, refreshToken, isAuthenticated: true })
  },
  setAccessToken: (accessToken) => set({ accessToken }),
  updateUser: (partial) => set(s => ({ user: s.user ? { ...s.user, ...partial } : null })),
  clearAuth: () => {
    localStorage.removeItem('refreshToken')
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false })
  },
}))
