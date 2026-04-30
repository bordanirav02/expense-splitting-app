import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import { toast } from '../components/ui'

export function useSettlements(groupId: string) {
  return useQuery({
    queryKey: ['settlements', groupId],
    queryFn: async () => {
      const res = await api.get(`/groups/${groupId}/settlements`)
      return res.data.data as any[]
    },
    enabled: !!groupId,
    staleTime: 30_000,
  })
}

export function useSettleUp(groupId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: { fromUserId: string; toUserId: string; amount: number }) => {
      const res = await api.post(`/groups/${groupId}/settle`, data)
      return res.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settlements', groupId] })
      qc.invalidateQueries({ queryKey: ['balances', groupId] })
      qc.invalidateQueries({ queryKey: ['groups'] })
      toast.success('Payment recorded!')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to record payment'),
  })
}
