function hashColor(name: string): string {
  const colors = [
    '#5B6AF5','#EC4899','#8B5CF6','#06B6D4','#10B981',
    '#F59E0B','#EF4444','#3B82F6','#14B8A6','#F97316',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}

function initials(name: string): string {
  const parts = name.trim().split(' ')
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
const sizeMap: Record<AvatarSize, { box: string; text: string }> = {
  xs: { box: 'w-6 h-6', text: 'text-[10px]' },
  sm: { box: 'w-8 h-8', text: 'text-xs' },
  md: { box: 'w-10 h-10', text: 'text-sm' },
  lg: { box: 'w-12 h-12', text: 'text-base' },
  xl: { box: 'w-16 h-16', text: 'text-xl' },
}

interface AvatarProps {
  name: string
  size?: AvatarSize
  src?: string
  className?: string
}

export function Avatar({ name, size = 'md', src, className = '' }: AvatarProps) {
  const { box, text } = sizeMap[size]
  const bg = hashColor(name)
  const inits = initials(name)

  return (
    <div
      className={`${box} rounded-full flex items-center justify-center font-semibold text-white font-display flex-shrink-0 overflow-hidden ${className}`}
      style={{ backgroundColor: bg }}
    >
      {src ? <img src={src} alt={name} className="w-full h-full object-cover" /> : <span className={text}>{inits}</span>}
    </div>
  )
}

export function AvatarStack({ names, max = 3, size = 'sm' }: { names: string[]; max?: number; size?: AvatarSize }) {
  const visible = names.slice(0, max)
  const extra = names.length - max
  const { box, text } = sizeMap[size]
  return (
    <div className="flex -space-x-2">
      {visible.map((n, i) => (
        <div key={i} className="ring-2 ring-surface rounded-full" style={{ zIndex: visible.length - i }}>
          <Avatar name={n} size={size} />
        </div>
      ))}
      {extra > 0 && (
        <div className={`${box} rounded-full bg-surface-2 border-2 border-surface flex items-center justify-center font-medium text-t2 ${text} flex-shrink-0`}>
          +{extra}
        </div>
      )}
    </div>
  )
}
