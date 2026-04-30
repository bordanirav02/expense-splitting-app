import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useEffect, useState } from 'react'
import api from '../lib/axios'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, refreshToken, setAuth, clearAuth } = useAuthStore()
  const [checking, setChecking] = useState(!isAuthenticated && !!refreshToken)

  useEffect(() => {
    if (!isAuthenticated && refreshToken) {
      api.post('/auth/refresh', {}, { headers: { Authorization: `Bearer ${refreshToken}` } })
        .then(async (res) => {
          const { accessToken } = res.data.data
          useAuthStore.getState().setAccessToken(accessToken)
          const meRes = await api.get('/users/me', { headers: { Authorization: `Bearer ${accessToken}` } })
          setAuth(meRes.data.data, accessToken, refreshToken)
        })
        .catch(() => clearAuth())
        .finally(() => setChecking(false))
    }
  }, [])

  if (checking) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  )

  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}
