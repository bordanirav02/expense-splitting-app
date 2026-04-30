import { Link } from 'react-router-dom'
import { DollarSign } from 'lucide-react'
import { Avatar } from '../ui/Avatar'
import { useAuthStore } from '../../store/authStore'

export function TopBar() {
  const { user } = useAuthStore()
  return (
    <header className="lg:hidden sticky top-0 z-40 bg-surface border-b border-border px-4 h-14 flex items-center justify-between">
      <Link to="/dashboard" className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
          <DollarSign size={14} className="text-white" />
        </div>
        <span className="font-display font-semibold text-t1 text-sm">SplitEase</span>
      </Link>
      <Link to="/settings">
        <Avatar name={user?.name || 'U'} size="sm" />
      </Link>
    </header>
  )
}
