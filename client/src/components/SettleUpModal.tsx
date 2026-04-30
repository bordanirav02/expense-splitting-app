import { ArrowRight, CheckCircle } from 'lucide-react'
import { Modal, Button, Avatar, EmptyState } from './ui'

interface Balance {
  fromUserId: string
  toUserId: string
  amount: number
  fromUser?: { id: string; name: string; email: string; avatarUrl?: string | null }
  toUser?: { id: string; name: string; email: string; avatarUrl?: string | null }
}

interface SettleUpModalProps {
  open: boolean
  balances: Balance[]
  onSettle: (fromUserId: string, toUserId: string, amount: number) => Promise<void>
  onClose: () => void
  isLoading?: boolean
}

export function SettleUpModal({ open, balances, onSettle, onClose, isLoading }: SettleUpModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Settle Up" size="md">
      {balances.length === 0 ? (
        <EmptyState
          icon={<CheckCircle size={32} />}
          title="All settled up!"
          description="No outstanding balances in this group."
        />
      ) : (
        <div className="space-y-3">
          {balances.map((b, i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-surface-2 rounded-xl">
              <Avatar name={b.fromUser?.name || '?'} size="sm" src={b.fromUser?.avatarUrl ?? undefined} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-sm">
                  <span className="font-semibold text-t1 truncate">{b.fromUser?.name || b.fromUserId}</span>
                  <ArrowRight size={13} className="text-t3 flex-shrink-0" />
                  <span className="font-semibold text-t1 truncate">{b.toUser?.name || b.toUserId}</span>
                </div>
                <p className="text-xs text-t3 font-mono mt-0.5">${Number(b.amount).toFixed(2)}</p>
              </div>
              <Avatar name={b.toUser?.name || '?'} size="sm" src={b.toUser?.avatarUrl ?? undefined} />
              <Button
                size="sm"
                variant="outline"
                loading={isLoading}
                onClick={() => onSettle(b.fromUserId, b.toUserId, b.amount)}
                className="flex-shrink-0"
              >
                Mark Paid
              </Button>
            </div>
          ))}
        </div>
      )}
    </Modal>
  )
}

export default SettleUpModal
