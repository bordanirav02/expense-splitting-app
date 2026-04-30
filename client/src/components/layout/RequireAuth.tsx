import { Navigate, useLocation } from 'react-router-dom'
import { useEffect, useState, ReactNode } from 'react'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/axios'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, refreshToken, setAuth, clearAuth, accessToken } = useAuthStore()
  const location = useLocation()
  const [checking, setChecking] = useState(!isAuthenticated && !!refreshToken)

  useEffect(() => {
    if (!isAuthenticated && refreshToken) {
      api.post('/auth/refresh', {}, { headers: { Authorization: `Bearer ${refreshToken}` } })
        .then(async res => {
          const { accessToken: newToken } = res.data.data
          useAuthStore.getState().setAccessToken(newToken)
          const me = await api.get('/users/me', { headers: { Authorization: `Bearer ${newToken}` } })
          setAuth(me.data.data, newToken, refreshToken)
        })
        .catch(() => clearAuth())
        .finally(() => setChecking(false))
    }
  }, [])

  if (checking) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin" style={{ borderWidth: '3px' }} />
          <p className="text-sm text-t2">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}
