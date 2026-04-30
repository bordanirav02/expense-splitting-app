import { useState, useMemo } from 'react'
import { Plus, Search, Users } from 'lucide-react'
import { useGroups } from '../hooks/useGroups'
import { GroupCard } from '../components/GroupCard'
import { EmptyState, CardSkeleton } from '../components/ui'
import CreateGroupModal from './modals/CreateGroupModal'

export default function GroupsPage() {
  const { data: groups, isLoading } = useGroups()
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  const filtered = useMemo(() => {
    if (!groups) return []
    if (!search.trim()) return groups
    const q = search.toLowerCase()
    return groups.filter(g =>
      g.name.toLowerCase().includes(q) ||
      g.description?.toLowerCase().includes(q)
    )
  }, [groups, search])

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 lg:px-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-t1">Groups</h1>
          <p className="text-sm text-t3 font-body mt-1">
            {isLoading ? '' : `${groups?.length ?? 0} group${groups?.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 bg-primary text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-primary-hover transition-colors shadow-sm"
        >
          <Plus size={16} />
          New Group
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-t3" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search groups..."
          className="w-full pl-9 pr-4 py-2.5 bg-surface border border-border rounded-xl text-sm text-t1 font-body placeholder:text-t3 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        search ? (
          <EmptyState
            icon={<Search size={32} />}
            title="No groups found"
            description={`No groups match "${search}"`}
          />
        ) : (
          <EmptyState
            icon={<Users size={32} />}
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
        )
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map(group => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>
      )}

      <CreateGroupModal open={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  )
}
