import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus, TrendingUp, TrendingDown, Wallet } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useGroups } from '../hooks/useGroups'
import { GroupCard } from '../components/GroupCard'
import { CardSkeleton, EmptyState } from '../components/ui'
import CreateGroupModal from './modals/CreateGroupModal'

function StatCard({
  label, value, sublabel, positive, icon,
}: {
  label: string
  value: string
  sublabel?: string
  positive?: boolean
  icon: React.ReactNode
}) {
  return (
    <div className="bg-surface rounded-2xl shadow-card border border-border p-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${positive === true ? 'bg-green-50 text-success' : positive === false ? 'bg-red-50 text-danger' : 'bg-primary-light text-primary'}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-t3 font-body uppercase tracking-wide truncate">{label}</p>
        <p className={`text-xl font-mono font-bold mt-0.5 ${positive === true ? 'text-success' : positive === false ? 'text-danger' : 'text-t1'}`}>
          {value}
        </p>
        {sublabel && <p className="text-xs text-t3 font-body mt-0.5">{sublabel}</p>}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { data: groups, isLoading } = useGroups()
  const [showCreate, setShowCreate] = useState(false)

  const stats = useMemo(() => {
    if (!groups) return { net: 0, owedToYou: 0, youOwe: 0 }
    let owedToYou = 0, youOwe = 0
    for (const g of groups) {
      if (g.myBalance > 0.005) owedToYou += g.myBalance
      else if (g.myBalance < -0.005) youOwe += Math.abs(g.myBalance)
    }
    return { net: owedToYou - youOwe, owedToYou, youOwe }
  }, [groups])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-t1">
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-t3 font-body mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        <StatCard
          label="Net balance"
          value={`${stats.net >= 0 ? '+' : '-'}$${Math.abs(stats.net).toFixed(2)}`}
          sublabel="across all groups"
          positive={stats.net > 0.005 ? true : stats.net < -0.005 ? false : undefined}
          icon={<Wallet size={20} />}
        />
        <StatCard
          label="Owed to you"
          value={`$${stats.owedToYou.toFixed(2)}`}
          sublabel={`${groups?.filter(g => g.myBalance > 0.005).length ?? 0} groups`}
          positive={stats.owedToYou > 0.005 ? true : undefined}
          icon={<TrendingUp size={20} />}
        />
        <StatCard
          label="You owe"
          value={`$${stats.youOwe.toFixed(2)}`}
          sublabel={`${groups?.filter(g => g.myBalance < -0.005).length ?? 0} groups`}
          positive={stats.youOwe > 0.005 ? false : undefined}
          icon={<TrendingDown size={20} />}
        />
      </div>

      {/* Groups */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-semibold text-lg text-t1">Your Groups</h2>
        <div className="flex items-center gap-2">
          {(groups?.length ?? 0) > 4 && (
            <Link to="/groups" className="text-sm text-primary font-medium flex items-center gap-1 hover:underline font-body">
              View all <ArrowRight size={14} />
            </Link>
          )}
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 bg-primary text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-primary-hover transition-colors shadow-sm"
          >
            <Plus size={15} />
            New Group
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : !groups || groups.length === 0 ? (
        <EmptyState
          icon={<Wallet size={32} />}
          title="No groups yet"
          description="Create a group to start splitting expenses with friends."
          action={
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 bg-primary text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-primary-hover transition-colors shadow-sm"
            >
              <Plus size={16} />
              Create your first group
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {groups.slice(0, 4).map(group => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>
      )}

      <CreateGroupModal open={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  )
}
