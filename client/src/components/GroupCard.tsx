import { Link } from 'react-router-dom'
import { AvatarStack, BalanceChip } from './ui'

const GROUP_COLORS = [
  '#5B6AF5', '#EC4899', '#8B5CF6', '#06B6D4', '#10B981',
  '#F59E0B', '#3B82F6', '#14B8A6', '#F97316', '#EF4444',
]

function groupColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return GROUP_COLORS[Math.abs(hash) % GROUP_COLORS.length]
}

interface GroupCardProps {
  group: {
    id: string
    name: string
    description?: string | null
    memberCount: number
    myBalance: number
    members: Array<{ id: string; name: string; avatarUrl?: string | null }>
  }
}

export function GroupCard({ group }: GroupCardProps) {
  const color = groupColor(group.name)
  const memberNames = group.members.map(m => m.name)

  return (
    <Link
      to={`/groups/${group.id}`}
      className="block bg-surface rounded-2xl shadow-card border border-border overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="h-1.5" style={{ backgroundColor: color }} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-display font-semibold text-t1 truncate">{group.name}</h3>
            {group.description && (
              <p className="text-xs text-t3 mt-0.5 truncate font-body">{group.description}</p>
            )}
          </div>
          <BalanceChip amount={group.myBalance} className="flex-shrink-0 text-xs" />
        </div>
        <div className="flex items-center justify-between">
          <AvatarStack names={memberNames} max={4} size="xs" />
          <span className="text-xs text-t3 font-body">
            {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
          </span>
        </div>
      </div>
    </Link>
  )
}

export default GroupCard
