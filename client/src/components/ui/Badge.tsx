import { ReactNode } from 'react'

type BadgeVariant = 'default' | 'primary' | 'success' | 'danger' | 'warning' | 'outline'

const variants: Record<BadgeVariant, string> = {
  default: 'bg-surface-2 text-t2',
  primary: 'bg-primary-light text-primary',
  success: 'bg-green-50 text-success',
  danger: 'bg-red-50 text-danger',
  warning: 'bg-amber-50 text-warning',
  outline: 'border border-border text-t2 bg-surface',
}

const categoryConfig: Record<string, { color: string; emoji: string }> = {
  food: { color: 'bg-orange-50 text-orange-600', emoji: '🍔' },
  utilities: { color: 'bg-blue-50 text-blue-600', emoji: '⚡' },
  rent: { color: 'bg-purple-50 text-purple-600', emoji: '🏠' },
  entertainment: { color: 'bg-pink-50 text-pink-600', emoji: '🎮' },
  transport: { color: 'bg-cyan-50 text-cyan-600', emoji: '🚗' },
  healthcare: { color: 'bg-green-50 text-green-600', emoji: '💊' },
  shopping: { color: 'bg-yellow-50 text-yellow-600', emoji: '🛍️' },
  travel: { color: 'bg-indigo-50 text-indigo-600', emoji: '✈️' },
  other: { color: 'bg-gray-50 text-gray-600', emoji: '📦' },
}

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

export function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium font-body ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}

export function CategoryBadge({ category }: { category: string }) {
  const config = categoryConfig[category.toLowerCase()] || categoryConfig.other
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium capitalize ${config.color}`}>
      <span>{config.emoji}</span>
      {category}
    </span>
  )
}

export function getCategoryEmoji(category: string): string {
  return (categoryConfig[category?.toLowerCase()] || categoryConfig.other).emoji
}
