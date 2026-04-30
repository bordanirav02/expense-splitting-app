import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { LogOut, User } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useUpdateMe } from '../hooks/useUsers'
import { Input, Button, Avatar } from '../components/ui'
import api from '../lib/axios'
import { toast } from '../components/ui'

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
})

type ProfileForm = z.infer<typeof profileSchema>

export default function SettingsPage() {
  const { user, clearAuth } = useAuthStore()
  const updateMe = useUpdateMe()

  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '' },
  })

  useEffect(() => {
    if (user) reset({ name: user.name })
  }, [user])

  const handleLogout = async () => {
    try {
      const refreshToken = useAuthStore.getState().refreshToken
      if (refreshToken) {
        await api.post('/auth/logout', {}, { headers: { Authorization: `Bearer ${refreshToken}` } })
      }
    } catch {}
    clearAuth()
    window.location.href = '/login'
  }

  const onProfileSubmit = (data: ProfileForm) => {
    updateMe.mutate(data)
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-t1">Settings</h1>
        <p className="text-sm text-t3 font-body mt-1">Manage your account</p>
      </div>

      {/* Profile Section */}
      <div className="bg-surface rounded-2xl border border-border shadow-card p-6 mb-4">
        <div className="flex items-center gap-4 mb-6">
          <Avatar name={user?.name || '?'} size="xl" src={user?.avatarUrl ?? undefined} />
          <div>
            <h2 className="font-display font-semibold text-t1">{user?.name}</h2>
            <p className="text-sm text-t3 font-body">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-4">
          <Input
            label="Display name"
            error={errors.name?.message}
            iconLeft={<User size={16} />}
            {...register('name')}
          />

          <div>
            <label className="block text-xs font-medium text-t2 mb-1 font-body">Email</label>
            <input
              value={user?.email || ''}
              disabled
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-surface-2 text-t3 text-sm font-body cursor-not-allowed"
            />
            <p className="text-xs text-t3 mt-1 font-body">Email cannot be changed</p>
          </div>

          <Button
            type="submit"
            loading={updateMe.isPending}
            disabled={!isDirty}
            fullWidth
          >
            Save Changes
          </Button>
        </form>
      </div>

      {/* Account Actions */}
      <div className="bg-surface rounded-2xl border border-border shadow-card p-6">
        <h3 className="font-display font-semibold text-t1 mb-4">Account</h3>

        <Button
          variant="outline"
          fullWidth
          onClick={handleLogout}
          className="justify-start gap-3 text-t2"
        >
          <LogOut size={16} />
          Sign out
        </Button>
      </div>
    </div>
  )
}
