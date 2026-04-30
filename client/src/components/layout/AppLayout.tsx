import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'
import { TopBar } from './TopBar'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/axios'

export default function AppLayout() {
  const { isAuthenticated, refreshToken, setAuth, clearAuth } = useAuthStore()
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
          <div className="w-10 h-10 border-primary border-t-transparent rounded-full animate-spin" style={{ borderWidth: '3px', borderStyle: 'solid' }} />
          <p className="text-sm text-t2 font-body">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return (
    <div className="min-h-screen bg-bg flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 pb-20 lg:pb-0 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
