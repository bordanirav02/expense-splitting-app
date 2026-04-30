import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Mail, Save } from 'lucide-react'
import Navbar from '../components/Navbar'
import { useAuthStore } from '../store/authStore'
import api from '../lib/axios'
import { toast } from '../components/Toast'

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  avatarUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
})
type FormData = z.infer<typeof schema>

export default function ProfilePage() {
  const { user, setAuth, accessToken, refreshToken } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name || '', avatarUrl: user?.avatarUrl || '' },
  })

  const onSubmit = async (data: FormData) => {
    setIsLoading(true)
    try {
      const res = await api.put('/users/me', data)
      setAuth(res.data.data, accessToken!, refreshToken!)
      toast.success('Profile updated!')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-500 mt-1">Manage your account settings</p>
        </div>

        <div className="card mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="w-20 h-20 rounded-full object-cover" />
              ) : user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{user?.name}</h2>
              <p className="text-gray-500">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Full name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input {...register('name')} className="input pl-9" />
              </div>
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={user?.email || ''} disabled className="input pl-9 bg-gray-50 cursor-not-allowed" />
              </div>
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
            </div>

            <div>
              <label className="label">Avatar URL (optional)</label>
              <input {...register('avatarUrl')} className="input" placeholder="https://..." />
              {errors.avatarUrl && <p className="text-red-500 text-xs mt-1">{errors.avatarUrl.message}</p>}
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={isLoading || !isDirty} className="btn-primary flex items-center gap-2">
                <Save size={16} /> {isLoading ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
