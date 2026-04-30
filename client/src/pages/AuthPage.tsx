import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { DollarSign } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useLogin, useRegister } from '../hooks/useAuth'
import { useAuthStore } from '../store/authStore'
import { Button, Input } from '../components/ui'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type LoginData = z.infer<typeof loginSchema>
type RegisterData = z.infer<typeof registerSchema>

export default function AuthPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const { isAuthenticated } = useAuthStore()
  const login = useLogin()
  const register = useRegister()

  const loginForm = useForm<LoginData>({ resolver: zodResolver(loginSchema) })
  const registerForm = useForm<RegisterData>({ resolver: zodResolver(registerSchema) })

  if (isAuthenticated) return <Navigate to="/" replace />

  return (
    <div
      className="min-h-dvh flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(ellipse at 60% 20%, #EEF0FE 0%, #F7F8FC 60%)' }}
    >
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-card mb-3">
            <DollarSign size={28} className="text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold text-t1">SplitEase</h1>
          <p className="text-sm text-t2 mt-1">Split expenses, stay friends</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-modal p-8">
          {/* Tab switcher */}
          <div className="flex gap-1 p-1 bg-surface-2 rounded-xl mb-7">
            {(['login', 'register'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={[
                  'flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-150 capitalize',
                  tab === t ? 'bg-white text-primary shadow-sm' : 'text-t2 hover:text-t1',
                ].join(' ')}
              >
                {t === 'login' ? 'Log In' : 'Sign Up'}
              </button>
            ))}
          </div>

          {/* Login form */}
          {tab === 'login' && (
            <form onSubmit={loginForm.handleSubmit(d => login.mutate(d))} className="space-y-4">
              <Input
                label="Email address"
                type="email"
                autoComplete="email"

                error={loginForm.formState.errors.email?.message}
                {...loginForm.register('email')}
              />
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"

                error={loginForm.formState.errors.password?.message}
                {...loginForm.register('password')}
              />
              <button type="button" className="text-xs text-primary hover:underline">
                Forgot password?
              </button>
              <Button type="submit" fullWidth size="lg" loading={login.isPending}>
                Sign in
              </Button>
            </form>
          )}

          {/* Register form */}
          {tab === 'register' && (
            <form onSubmit={registerForm.handleSubmit(d => register.mutate(d))} className="space-y-4">
              <Input
                label="Full name"
                type="text"
                autoComplete="name"

                error={registerForm.formState.errors.name?.message}
                {...registerForm.register('name')}
              />
              <Input
                label="Email address"
                type="email"
                autoComplete="email"

                error={registerForm.formState.errors.email?.message}
                {...registerForm.register('email')}
              />
              <Input
                label="Password"
                type="password"
                autoComplete="new-password"

                error={registerForm.formState.errors.password?.message}
                {...registerForm.register('password')}
              />
              <Input
                label="Confirm password"
                type="password"
                autoComplete="new-password"

                error={registerForm.formState.errors.confirmPassword?.message}
                {...registerForm.register('confirmPassword')}
              />
              <Button type="submit" fullWidth size="lg" loading={register.isPending}>
                Create account
              </Button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-t3 mt-6">
          By signing in you agree to our{' '}
          <span className="text-primary cursor-pointer hover:underline">Terms</span> and{' '}
          <span className="text-primary cursor-pointer hover:underline">Privacy Policy</span>
        </p>
      </div>
    </div>
  )
}
