import { useQuery } from '@tanstack/react-query'
import api from '../lib/axios'

export function useBalances(groupId: string) {
  return useQuery({
    queryKey: ['balances', groupId],
    queryFn: async () => {
      const res = await api.get(`/groups/${groupId}/balances`)
      return res.data.data as any[]
    },
    enabled: !!groupId,
    staleTime: 30_000,
  })
}

export function useSimplifiedBalances(groupId: string) {
  return useQuery({
    queryKey: ['balances', groupId, 'simplified'],
    queryFn: async () => {
      const res = await api.get(`/groups/${groupId}/balances/simplified`)
      return res.data.data as any[]
    },
    enabled: !!groupId,
    staleTime: 30_000,
  })
}
