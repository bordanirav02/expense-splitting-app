import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import { useAuthStore } from '../store/authStore'
import { toast } from '../components/ui/Toast'

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => { const r = await api.get('/users/me'); return r.data.data },
  })
}

export function useUpdateMe() {
  const qc = useQueryClient()
  const { setAuth, accessToken, refreshToken } = useAuthStore()
  return useMutation({
    mutationFn: async (data: { name?: string; avatarUrl?: string }) => {
      const r = await api.put('/users/me', data)
      return r.data.data
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['me'] })
      setAuth(data, accessToken!, refreshToken!)
      toast.success('Profile updated')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Update failed'),
  })
}
