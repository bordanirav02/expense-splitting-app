import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, Plus, Users, DollarSign, BarChart2, ArrowRight, UserPlus, Trash2,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useGroup } from '../hooks/useGroups'
import { useExpenses, useCreateExpense, useUpdateExpense, useDeleteExpense } from '../hooks/useExpenses'
import { useSimplifiedBalances } from '../hooks/useBalances'
import { useSettlements, useSettleUp } from '../hooks/useSettlements'
import { useAnalytics } from '../hooks/useAnalytics'
import { useInviteMember, useRemoveMember, useDeleteGroup } from '../hooks/useGroups'
import {
  Tabs, Avatar, AvatarStack, ListSkeleton, EmptyState, ConfirmDialog, toast, Badge,
} from '../components/ui'
import { ExpenseItem } from '../components/ExpenseItem'
import { AddExpenseModal } from '../components/AddExpenseModal'
import { SettleUpModal } from '../components/SettleUpModal'
import { AnalyticsPanel } from '../components/AnalyticsPanel'

const GROUP_COLORS = [
  '#5B6AF5', '#EC4899', '#8B5CF6', '#06B6D4', '#10B981',
  '#F59E0B', '#3B82F6', '#14B8A6', '#F97316', '#EF4444',
]
function groupColor(name: string) {
  let h = 0; for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
  return GROUP_COLORS[Math.abs(h) % GROUP_COLORS.length]
}

const TABS = [
  { id: 'expenses', label: 'Expenses', icon: <DollarSign size={15} /> },
  { id: 'balances', label: 'Balances', icon: <Users size={15} /> },
  { id: 'settlements', label: 'Settlements', icon: <ArrowRight size={15} /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart2 size={15} /> },
]

export default function GroupDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const groupId = id!

  const [activeTab, setActiveTab] = useState('expenses')
  const [addExpenseOpen, setAddExpenseOpen] = useState(false)
  const [editExpense, setEditExpense] = useState<any>(null)
  const [settleUpOpen, setSettleUpOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [deleteGroupOpen, setDeleteGroupOpen] = useState(false)

  const { data: group, isLoading: groupLoading } = useGroup(groupId)
  const { data: expensesData, isLoading: expLoading } = useExpenses(groupId)
  const { data: balances } = useSimplifiedBalances(groupId)
  const { data: settlements, isLoading: settleLoading } = useSettlements(groupId)
  const { data: analytics } = useAnalytics(groupId)

  const createExpense = useCreateExpense(groupId)
  const updateExpense = useUpdateExpense(groupId)
  const deleteExpense = useDeleteExpense(groupId)
  const inviteMember = useInviteMember(groupId)
  const removeMember = useRemoveMember(groupId)
  const deleteGroup = useDeleteGroup(groupId)
  const settleUp = useSettleUp(groupId)

  const expenses = expensesData?.data ?? []
  const members = group?.members?.map((m: any) => m.user) ?? []
  const isAdmin = group?.members?.find((m: any) => m.userId === user?.id)?.role === 'admin'

  const handleAddExpense = async (data: any) => {
    await createExpense.mutateAsync(data)
    setAddExpenseOpen(false)
  }

  const handleUpdateExpense = async (data: any) => {
    await updateExpense.mutateAsync({ id: editExpense.id, data })
    setEditExpense(null)
  }

  const handleDeleteExpense = (expenseId: string) => {
    deleteExpense.mutate(expenseId)
  }

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    await inviteMember.mutateAsync(inviteEmail.trim())
    setInviteEmail('')
  }

  const handleSettle = async (fromUserId: string, toUserId: string, amount: number) => {
    await settleUp.mutateAsync({ fromUserId, toUserId, amount })
    setSettleUpOpen(false)
  }

  const handleDeleteGroup = () => {
    deleteGroup.mutate(undefined, {
      onSuccess: () => navigate('/groups'),
    })
  }

  if (groupLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6 lg:px-8">
        <ListSkeleton count={8} />
      </div>
    )
  }

  if (!group) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6 lg:px-8">
        <EmptyState icon={<Users size={32} />} title="Group not found" description="This group doesn't exist or you're not a member." />
      </div>
    )
  }

  const color = groupColor(group.name)

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <Link to="/groups" className="inline-flex items-center gap-1.5 text-sm text-t3 hover:text-t1 font-body mb-3 transition-colors">
          <ArrowLeft size={15} /> Groups
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-display font-bold"
              style={{ backgroundColor: color }}
            >
              {group.name[0].toUpperCase()}
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-t1">{group.name}</h1>
              {group.description && (
                <p className="text-sm text-t3 font-body">{group.description}</p>
              )}
            </div>
          </div>
          <AvatarStack names={members.map((m: any) => m.name)} max={5} size="sm" />
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={TABS} active={activeTab} onChange={setActiveTab} variant="underline" />

      <div className="mt-5">
        {/* ── EXPENSES TAB ── */}
        {activeTab === 'expenses' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-t3 font-body">{expenses.length} expense{expenses.length !== 1 ? 's' : ''}</p>
              <button
                onClick={() => setAddExpenseOpen(true)}
                className="flex items-center gap-1.5 bg-primary text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-primary-hover transition-colors shadow-sm"
              >
                <Plus size={15} />
                Add Expense
              </button>
            </div>

            {expLoading ? (
              <ListSkeleton count={5} />
            ) : expenses.length === 0 ? (
              <EmptyState
                icon={<DollarSign size={32} />}
                title="No expenses yet"
                description="Add the first expense to start tracking."
                action={
                  <button
                    onClick={() => setAddExpenseOpen(true)}
                    className="inline-flex items-center gap-2 bg-primary text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-primary-hover transition-colors shadow-sm"
                  >
                    <Plus size={16} />
                    Add first expense
                  </button>
                }
              />
            ) : (
              <div className="bg-surface rounded-2xl border border-border shadow-card px-4 divide-y divide-border">
                {expenses.map((expense: any) => (
                  <ExpenseItem
                    key={expense.id}
                    expense={expense}
                    onEdit={setEditExpense}
                    onDelete={handleDeleteExpense}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── BALANCES TAB ── */}
        {activeTab === 'balances' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-t3 font-body">Simplified debts</p>
              {(balances?.length ?? 0) > 0 && (
                <button
                  onClick={() => setSettleUpOpen(true)}
                  className="flex items-center gap-1.5 bg-success text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-green-600 transition-colors shadow-sm"
                >
                  Settle Up
                </button>
              )}
            </div>

            {!balances ? (
              <ListSkeleton count={3} />
            ) : balances.length === 0 ? (
              <div className="bg-surface rounded-2xl border border-border shadow-card p-8 text-center">
                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">✓</span>
                </div>
                <p className="font-semibold text-t1 font-display">All settled up!</p>
                <p className="text-sm text-t3 font-body mt-1">No outstanding balances.</p>
              </div>
            ) : (
              <div className="bg-surface rounded-2xl border border-border shadow-card divide-y divide-border">
                {balances.map((b: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-4">
                    <Avatar name={b.fromUser?.name || '?'} size="sm" src={b.fromUser?.avatarUrl} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-body">
                        <span className="font-semibold text-t1">
                          {b.fromUser?.id === user?.id ? 'You' : b.fromUser?.name}
                        </span>
                        <ArrowRight size={13} className="text-t3" />
                        <span className="font-semibold text-t1">
                          {b.toUser?.id === user?.id ? 'You' : b.toUser?.name}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono font-semibold text-sm text-danger">
                      ${Number(b.amount).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── SETTLEMENTS TAB ── */}
        {activeTab === 'settlements' && (
          <div>
            {settleLoading ? (
              <ListSkeleton count={4} />
            ) : !settlements || settlements.length === 0 ? (
              <EmptyState
                icon={<ArrowRight size={32} />}
                title="No settlements yet"
                description="Settlements will appear here once members start paying each other."
              />
            ) : (
              <div className="bg-surface rounded-2xl border border-border shadow-card divide-y divide-border">
                {settlements.map((s: any) => (
                  <div key={s.id} className="flex items-center gap-3 p-4">
                    <Avatar name={s.fromUser?.name || '?'} size="sm" src={s.fromUser?.avatarUrl} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-body">
                        <span className="font-medium text-t1">
                          {s.fromUser?.id === user?.id ? 'You' : s.fromUser?.name}
                        </span>
                        <ArrowRight size={12} className="text-t3" />
                        <span className="font-medium text-t1">
                          {s.toUser?.id === user?.id ? 'You' : s.toUser?.name}
                        </span>
                      </div>
                      <p className="text-xs text-t3 font-body mt-0.5">
                        {new Date(s.settledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-semibold text-sm text-success">
                        ${Number(s.amount).toFixed(2)}
                      </span>
                      <Badge variant="success" className="ml-2">paid</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {activeTab === 'analytics' && (
          <div>
            {!analytics ? (
              <ListSkeleton count={6} />
            ) : (
              <AnalyticsPanel data={analytics} />
            )}
          </div>
        )}
      </div>

      {/* Members & Settings (always visible at bottom) */}
      <div className="mt-8 bg-surface rounded-2xl border border-border shadow-card p-5">
        <h3 className="font-display font-semibold text-t1 mb-4">Members</h3>
        <div className="space-y-3 mb-4">
          {group.members?.map((m: any) => (
            <div key={m.userId} className="flex items-center gap-3">
              <Avatar name={m.user.name} size="sm" src={m.user.avatarUrl} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-t1 font-body">{m.user.name}</p>
                <p className="text-xs text-t3 font-body">{m.user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                {m.role === 'admin' && <Badge variant="primary">admin</Badge>}
                {isAdmin && m.userId !== user?.id && (
                  <button
                    onClick={() => removeMember.mutate(m.userId)}
                    className="p-1.5 text-t3 hover:text-danger hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {isAdmin && (
          <form onSubmit={handleInvite} className="flex gap-2">
            <input
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              placeholder="Invite by email..."
              type="email"
              className="flex-1 px-3 py-2 rounded-xl border border-border bg-surface text-sm font-body text-t1 placeholder:text-t3 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
            <button
              type="submit"
              disabled={inviteMember.isPending}
              className="flex items-center gap-1.5 px-3 py-2 bg-primary-light text-primary text-sm font-medium rounded-xl hover:bg-primary hover:text-white transition-colors"
            >
              <UserPlus size={15} />
              Invite
            </button>
          </form>
        )}
      </div>

      {/* Danger Zone */}
      {isAdmin && (
        <div className="mt-4 bg-surface rounded-2xl border border-red-100 p-5">
          <h3 className="font-display font-semibold text-danger mb-2 text-sm">Danger Zone</h3>
          <p className="text-xs text-t3 font-body mb-3">
            Deleting a group is permanent. All expenses must be settled first.
          </p>
          <button
            onClick={() => setDeleteGroupOpen(true)}
            className="flex items-center gap-1.5 text-sm text-danger hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors font-medium"
          >
            <Trash2 size={14} />
            Delete Group
          </button>
        </div>
      )}

      {/* Modals */}
      <AddExpenseModal
        open={addExpenseOpen}
        members={members}
        onClose={() => setAddExpenseOpen(false)}
        onSubmit={handleAddExpense}
        isLoading={createExpense.isPending}
      />

      {editExpense && (
        <AddExpenseModal
          open={!!editExpense}
          members={members}
          onClose={() => setEditExpense(null)}
          onSubmit={handleUpdateExpense}
          initialData={editExpense}
          isLoading={updateExpense.isPending}
        />
      )}

      <SettleUpModal
        open={settleUpOpen}
        balances={balances ?? []}
        onSettle={handleSettle}
        onClose={() => setSettleUpOpen(false)}
        isLoading={settleUp.isPending}
      />

      <ConfirmDialog
        open={deleteGroupOpen}
        onClose={() => setDeleteGroupOpen(false)}
        onConfirm={handleDeleteGroup}
        title="Delete group?"
        description="This will permanently delete the group and all its expense history. This cannot be undone."
        confirmLabel="Delete Group"
        variant="danger"
      />
    </div>
  )
}
