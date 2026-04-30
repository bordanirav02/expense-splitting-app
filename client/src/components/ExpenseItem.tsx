import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { ConfirmDialog, getCategoryEmoji } from './ui'
import { useAuthStore } from '../store/authStore'

const CATEGORY_BG: Record<string, string> = {
  food: 'bg-orange-100',
  utilities: 'bg-blue-100',
  rent: 'bg-purple-100',
  entertainment: 'bg-pink-100',
  transport: 'bg-cyan-100',
  healthcare: 'bg-green-100',
  shopping: 'bg-yellow-100',
  travel: 'bg-indigo-100',
  other: 'bg-surface-2',
}

interface Split {
  userId: string
  amountOwed: number
  user?: { id: string; name: string; email: string }
}

interface Expense {
  id: string
  description: string
  amount: number
  category: string
  date: string
  payer: { id: string; name: string; email: string; avatarUrl?: string | null }
  splits: Split[]
}

interface ExpenseItemProps {
  expense: Expense
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
}

export function ExpenseItem({ expense, onEdit, onDelete }: ExpenseItemProps) {
  const { user } = useAuthStore()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const myShare = expense.splits.find(s => s.userId === user?.id)
  const isPayer = expense.payer.id === user?.id
  const emoji = getCategoryEmoji(expense.category)
  const bgClass = CATEGORY_BG[expense.category?.toLowerCase()] || CATEGORY_BG.other

  const formattedDate = new Date(expense.date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric',
  })

  const netAmount = isPayer && myShare
    ? Number(expense.amount) - Number(myShare.amountOwed)
    : myShare
      ? Number(myShare.amountOwed)
      : null

  return (
    <>
      <div className="flex items-center gap-3 py-3 group hover:bg-surface-2 -mx-2 px-2 rounded-xl transition-colors">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${bgClass}`}>
          {emoji}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium text-t1 text-sm truncate font-body">{expense.description}</p>
          <p className="text-xs text-t3 mt-0.5 font-body">
            {isPayer ? 'You paid' : `${expense.payer.name} paid`} · {formattedDate}
          </p>
        </div>

        <div className="text-right flex-shrink-0 mr-1">
          <p className="font-mono font-semibold text-t1 text-sm">${Number(expense.amount).toFixed(2)}</p>
          {netAmount !== null && (
            <p className={`text-xs font-mono ${isPayer ? 'text-success' : 'text-danger'}`}>
              {isPayer ? `+$${netAmount.toFixed(2)}` : `-$${netAmount.toFixed(2)}`}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => onEdit(expense)}
            className="p-1.5 text-t3 hover:text-primary hover:bg-primary-light rounded-lg transition-colors"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => setConfirmOpen(true)}
            className="p-1.5 text-t3 hover:text-danger hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => { onDelete(expense.id); setConfirmOpen(false) }}
        title="Delete expense?"
        description={`Delete "${expense.description}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </>
  )
}

export default ExpenseItem
