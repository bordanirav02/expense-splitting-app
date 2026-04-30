import { ReactNode } from 'react'

interface Tab { id: string; label: string; icon?: ReactNode }

interface TabsProps {
  tabs: Tab[]
  active: string
  onChange: (id: string) => void
  variant?: 'underline' | 'pill'
}

export function Tabs({ tabs, active, onChange, variant = 'underline' }: TabsProps) {
  if (variant === 'pill') {
    return (
      <div className="flex gap-1 p-1 bg-surface-2 rounded-xl">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={[
              'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
              active === tab.id
                ? 'bg-surface text-t1 shadow-sm'
                : 'text-t2 hover:text-t1',
            ].join(' ')}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="flex border-b border-border overflow-x-auto scrollbar-none">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={[
            'flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap transition-all duration-150 border-b-2 -mb-px',
            active === tab.id
              ? 'border-primary text-primary'
              : 'border-transparent text-t2 hover:text-t1 hover:border-border',
          ].join(' ')}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  )
}
