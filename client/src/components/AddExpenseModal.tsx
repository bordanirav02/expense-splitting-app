import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal, Button, Input } from './ui'
import { getCategoryEmoji } from './ui'

const CATEGORIES = ['food', 'utilities', 'rent', 'entertainment', 'transport', 'healthcare', 'shopping', 'travel', 'other']

const CATEGORY_COLORS: Record<string, string> = {
  food: 'bg-orange-100 text-orange-700 border-orange-200',
  utilities: 'bg-blue-100 text-blue-700 border-blue-200',
  rent: 'bg-purple-100 text-purple-700 border-purple-200',
  entertainment: 'bg-pink-100 text-pink-700 border-pink-200',
  transport: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  healthcare: 'bg-green-100 text-green-700 border-green-200',
  shopping: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  travel: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  other: 'bg-surface-2 text-t2 border-border',
}

const schema = z.object({
  description: z.string().min(1, 'Description required'),
  amount: z.number({ invalid_type_error: 'Enter a valid amount' }).positive('Must be positive'),
  category: z.string().min(1),
  splitType: z.enum(['equal', 'custom', 'percent']),
  paidBy: z.string().min(1, 'Select who paid'),
  date: z.string().min(1),
})

type FormData = z.infer<typeof schema>

interface Member {
  id: string
  name: string
  email: string
  avatarUrl?: string | null
}

interface AddExpenseModalProps {
  open: boolean
  members: Member[]
  onClose: () => void
  onSubmit: (data: any) => Promise<void>
  initialData?: any
  isLoading?: boolean
}

export function AddExpenseModal({ open, members, onClose, onSubmit, initialData, isLoading }: AddExpenseModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialData?.category || 'other')
  const [splitType, setSplitType] = useState<'equal' | 'custom' | 'percent'>(initialData?.splitType || 'equal')
  const [splitValues, setSplitValues] = useState<Record<string, string>>({})

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      description: initialData?.description || '',
      amount: initialData?.amount ? Number(initialData.amount) : undefined,
      category: initialData?.category || 'other',
      splitType: initialData?.splitType || 'equal',
      paidBy: initialData?.payer?.id || members[0]?.id || '',
      date: initialData?.date
        ? new Date(initialData.date).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
    },
  })

  const handleClose = () => {
    reset()
    setSplitValues({})
    onClose()
  }

  const handleFormSubmit = async (data: FormData) => {
    const payload: any = {
      ...data,
      category: selectedCategory,
      splitType,
    }

    if (splitType !== 'equal') {
      payload.splits = members.map(m => ({
        userId: m.id,
        ...(splitType === 'custom' ? { amount: parseFloat(splitValues[m.id] || '0') } : { percent: parseFloat(splitValues[m.id] || '0') }),
      }))
    }

    await onSubmit(payload)
    handleClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={initialData ? 'Edit Expense' : 'Add Expense'}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button loading={isLoading} onClick={handleSubmit(handleFormSubmit)}>
            {initialData ? 'Save Changes' : 'Add Expense'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Input
          label="Description"
          placeholder="What was this for?"
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Amount ($)"
            type="number"
            step="0.01"
            placeholder="0.00"
            error={errors.amount?.message}
            {...register('amount', { valueAsNumber: true })}
          />
          <div>
            <label className="block text-xs font-medium text-t2 mb-1 font-body">Date</label>
            <input
              type="date"
              {...register('date')}
              className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-t1 text-sm font-body focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-t2 mb-2 font-body">Category</label>
          <div className="grid grid-cols-5 gap-1.5">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={[
                  'flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-xs font-medium capitalize transition-all',
                  selectedCategory === cat
                    ? CATEGORY_COLORS[cat] + ' ring-2 ring-primary/20'
                    : 'bg-surface-2 text-t3 border-transparent hover:border-border',
                ].join(' ')}
              >
                <span className="text-base">{getCategoryEmoji(cat)}</span>
                <span className="truncate w-full text-center" style={{ fontSize: 10 }}>{cat}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-t2 mb-2 font-body">Paid by</label>
          <select
            {...register('paidBy')}
            className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-t1 text-sm font-body focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          >
            {members.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          {errors.paidBy && <p className="text-danger text-xs mt-1">{errors.paidBy.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-t2 mb-2 font-body">Split type</label>
          <div className="flex gap-1 p-1 bg-surface-2 rounded-xl">
            {(['equal', 'custom', 'percent'] as const).map(type => (
              <button
                key={type}
                type="button"
                onClick={() => setSplitType(type)}
                className={[
                  'flex-1 py-1.5 text-xs font-medium rounded-lg capitalize transition-all',
                  splitType === type
                    ? 'bg-surface text-t1 shadow-sm'
                    : 'text-t2 hover:text-t1',
                ].join(' ')}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {splitType !== 'equal' && (
          <div>
            <label className="block text-xs font-medium text-t2 mb-2 font-body">
              {splitType === 'percent' ? 'Percentages (must total 100%)' : 'Custom amounts'}
            </label>
            <div className="space-y-2">
              {members.map(member => (
                <div key={member.id} className="flex items-center gap-3">
                  <span className="text-sm text-t1 font-body flex-1 truncate">{member.name}</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.01"
                      placeholder={splitType === 'percent' ? '0' : '0.00'}
                      value={splitValues[member.id] || ''}
                      onChange={e => setSplitValues(prev => ({ ...prev, [member.id]: e.target.value }))}
                      className="w-24 px-3 py-1.5 rounded-lg border border-border bg-surface text-t1 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    />
                    <span className="text-t3 text-sm">{splitType === 'percent' ? '%' : '$'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default AddExpenseModal
