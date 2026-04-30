import { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {icon && (
        <div className="w-16 h-16 rounded-2xl bg-primary-light flex items-center justify-center text-primary mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-t1 font-display mb-1">{title}</h3>
      {description && <p className="text-sm text-t2 max-w-xs font-body">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
