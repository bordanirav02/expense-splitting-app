import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface BalanceChipProps {
  amount: number
  className?: string
  showIcon?: boolean
}

export function BalanceChip({ amount, className = '', showIcon = true }: BalanceChipProps) {
  const isPositive = amount > 0.005
  const isNegative = amount < -0.005
  const abs = Math.abs(amount)

  if (!isPositive && !isNegative) {
    return (
      <span className={`inline-flex items-center gap-1 text-t3 text-sm font-mono font-medium ${className}`}>
        {showIcon && <Minus size={13} />}
        Settled
      </span>
    )
  }

  return (
    <span className={`inline-flex items-center gap-1 text-sm font-mono font-medium ${isPositive ? 'text-success' : 'text-danger'} ${className}`}>
      {showIcon && (isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />)}
      {isPositive ? '+' : '-'}${abs.toFixed(2)}
    </span>
  )
}
