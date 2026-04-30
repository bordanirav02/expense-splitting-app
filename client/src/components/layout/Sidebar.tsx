import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, UserCheck, BarChart3, Settings, PlusCircle, LogOut, DollarSign } from 'lucide-react'
import { Avatar } from '../ui/Avatar'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/axios'
import { toast } from '../ui/Toast'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/groups', icon: Users, label: 'Groups' },
  { to: '/friends', icon: UserCheck, label: 'Friends' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export function Sidebar({ onAddExpense }: { onAddExpense?: () => void }) {
  const { user, clearAuth } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try { await api.post('/auth/logout') } catch {}
    clearAuth()
    navigate('/login')
    toast.success('Signed out')
  }

  return (
    <aside className="hidden lg:flex flex-col w-60 bg-surface border-r border-border h-screen sticky top-0 flex-shrink-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
            <DollarSign size={16} className="text-white" />
          </div>
          <span className="font-display font-semibold text-t1 text-base">SplitEase</span>
        </div>
      </div>

      {/* Add Expense CTA */}
      <div className="px-4 py-4">
        <button
          onClick={onAddExpense}
          className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white rounded-xl py-2.5 text-sm font-medium transition-colors duration-150 shadow-sm"
        >
          <PlusCircle size={16} />
          Add Expense
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => [
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
              isActive
                ? 'bg-primary-light text-primary'
                : 'text-t2 hover:bg-surface-2 hover:text-t1',
            ].join(' ')}
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? 'text-primary' : ''} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="border-t border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <Avatar name={user?.name || 'U'} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-t1 truncate">{user?.name}</p>
            <p className="text-xs text-t3 truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="p-1.5 text-t3 hover:text-danger hover:bg-red-50 rounded-lg transition-colors">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  )
}
