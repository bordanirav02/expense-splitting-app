import { useQuery } from '@tanstack/react-query'
import api from '../lib/axios'

export function useAnalytics(groupId: string) {
  return useQuery({
    queryKey: ['analytics', groupId],
    queryFn: async () => {
      const res = await api.get(`/groups/${groupId}/analytics`)
      return res.data.data
    },
    enabled: !!groupId,
    staleTime: 30_000,
  })
}
