import { useMemo } from 'react'
import { Users } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useGroups } from '../hooks/useGroups'
import { Avatar, BalanceChip, EmptyState, ListSkeleton } from '../components/ui'

interface FriendInfo {
  id: string
  name: string
  email: string
  avatarUrl?: string | null
  sharedGroups: string[]
  totalBalance: number
}

export default function FriendsPage() {
  const { user } = useAuthStore()
  const { data: groups, isLoading } = useGroups()

  const friends = useMemo((): FriendInfo[] => {
    if (!groups || !user) return []
    const map = new Map<string, FriendInfo>()

    for (const group of groups) {
      for (const member of group.members) {
        if (member.id === user.id) continue
        if (!map.has(member.id)) {
          map.set(member.id, {
            id: member.id,
            name: member.name,
            email: member.email,
            avatarUrl: member.avatarUrl,
            sharedGroups: [],
            totalBalance: 0,
          })
        }
        const f = map.get(member.id)!
        if (!f.sharedGroups.includes(group.name)) {
          f.sharedGroups.push(group.name)
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name))
  }, [groups, user])

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-t1">Friends</h1>
        <p className="text-sm text-t3 font-body mt-1">People you share groups with</p>
      </div>

      {isLoading ? (
        <ListSkeleton count={5} />
      ) : friends.length === 0 ? (
        <EmptyState
          icon={<Users size={32} />}
          title="No friends yet"
          description="Add members to your groups to see them here."
        />
      ) : (
        <div className="bg-surface rounded-2xl border border-border shadow-card divide-y divide-border">
          {friends.map(friend => (
            <div key={friend.id} className="flex items-center gap-3 p-4">
              <Avatar name={friend.name} size="md" src={friend.avatarUrl ?? undefined} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-t1 text-sm font-body truncate">{friend.name}</p>
                <p className="text-xs text-t3 font-body truncate">{friend.email}</p>
                {friend.sharedGroups.length > 0 && (
                  <p className="text-xs text-t3 font-body mt-0.5 truncate">
                    {friend.sharedGroups.slice(0, 2).join(', ')}
                    {friend.sharedGroups.length > 2 && ` +${friend.sharedGroups.length - 2} more`}
                  </p>
                )}
              </div>
              <div className="flex-shrink-0 text-right">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-2 text-xs text-t2 font-body">
                  {friend.sharedGroups.length} {friend.sharedGroups.length === 1 ? 'group' : 'groups'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
