import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, UserCheck, Settings } from 'lucide-react'

const items = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { to: '/groups', icon: Users, label: 'Groups' },
  { to: '/friends', icon: UserCheck, label: 'Friends' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export function BottomNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-border z-40 pb-safe">
      <div className="flex">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => [
              'flex-1 flex flex-col items-center gap-0.5 py-2 px-1 text-xs font-medium transition-colors duration-150',
              isActive ? 'text-primary' : 'text-t3 hover:text-t2',
            ].join(' ')}
          >
            {({ isActive }) => (
              <>
                <Icon size={22} className={isActive ? 'text-primary' : ''} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
