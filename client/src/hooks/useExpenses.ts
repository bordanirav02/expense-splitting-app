import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import { toast } from '../components/ui'

export function useExpenses(groupId: string, params?: Record<string, any>) {
  return useQuery({
    queryKey: ['expenses', groupId, params],
    queryFn: async () => {
      const res = await api.get(`/groups/${groupId}/expenses`, { params })
      return res.data
    },
    enabled: !!groupId,
    staleTime: 60_000,
  })
}

export function useCreateExpense(groupId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post(`/groups/${groupId}/expenses`, data)
      return res.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses', groupId] })
      qc.invalidateQueries({ queryKey: ['balances', groupId] })
      qc.invalidateQueries({ queryKey: ['groups'] })
      qc.invalidateQueries({ queryKey: ['analytics', groupId] })
      toast.success('Expense added!')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to add expense'),
  })
}

export function useUpdateExpense(groupId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await api.put(`/expenses/${id}`, data)
      return res.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses', groupId] })
      qc.invalidateQueries({ queryKey: ['balances', groupId] })
      qc.invalidateQueries({ queryKey: ['analytics', groupId] })
      toast.success('Expense updated!')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to update'),
  })
}

export function useDeleteExpense(groupId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => { await api.delete(`/expenses/${id}`) },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses', groupId] })
      qc.invalidateQueries({ queryKey: ['balances', groupId] })
      qc.invalidateQueries({ queryKey: ['groups'] })
      qc.invalidateQueries({ queryKey: ['analytics', groupId] })
      toast.success('Expense deleted')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to delete'),
  })
}
