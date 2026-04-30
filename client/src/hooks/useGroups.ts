import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import { toast } from '../components/ui'

export function useGroups() {
  return useQuery({
    queryKey: ['groups'],
    queryFn: async () => {
      const res = await api.get('/groups')
      return res.data.data as any[]
    },
    staleTime: 30_000,
  })
}

export function useGroup(id: string) {
  return useQuery({
    queryKey: ['groups', id],
    queryFn: async () => {
      const res = await api.get(`/groups/${id}`)
      return res.data.data
    },
    enabled: !!id,
    staleTime: 30_000,
  })
}

export function useCreateGroup() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: { name: string; description?: string }) => {
      const res = await api.post('/groups', data)
      return res.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups'] })
      toast.success('Group created!')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to create group'),
  })
}

export function useUpdateGroup(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: { name?: string; description?: string }) => {
      const res = await api.put(`/groups/${id}`, data)
      return res.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups', id] })
      qc.invalidateQueries({ queryKey: ['groups'] })
      toast.success('Group updated!')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to update group'),
  })
}

export function useDeleteGroup(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => { await api.delete(`/groups/${id}`) },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups'] })
      toast.success('Group deleted')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Cannot delete — settle all balances first'),
  })
}

export function useInviteMember(groupId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (email: string) => {
      const res = await api.post(`/groups/${groupId}/invite`, { email })
      return res.data.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups', groupId] })
      toast.success('Member added!')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to invite member'),
  })
}

export function useRemoveMember(groupId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (userId: string) => { await api.delete(`/groups/${groupId}/members/${userId}`) },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups', groupId] })
      toast.success('Member removed')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to remove member'),
  })
}
