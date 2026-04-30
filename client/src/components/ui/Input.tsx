import { forwardRef, InputHTMLAttributes, useState, ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  iconLeft?: ReactNode
  iconRight?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, iconLeft, iconRight, type, className = '', id, ...props }, ref) => {
    const [showPw, setShowPw] = useState(false)
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
    const isPassword = type === 'password'
    const inputType = isPassword ? (showPw ? 'text' : 'password') : type

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-medium text-t2 mb-1.5 font-body">
            {label}
          </label>
        )}
        <div className="relative">
          {iconLeft && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-t3 pointer-events-none">
              {iconLeft}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            className={[
              'w-full bg-surface border rounded-lg text-sm text-t1 placeholder:text-t3',
              'transition-all duration-150 outline-none',
              'focus:ring-2 focus:ring-primary/20 focus:border-primary',
              error ? 'border-danger focus:ring-danger/20 focus:border-danger' : 'border-border',
              iconLeft ? 'pl-9' : 'pl-3.5',
              isPassword || iconRight ? 'pr-10' : 'pr-3.5',
              'h-10',
              className,
            ].join(' ')}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPw(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-t3 hover:text-t2 transition-colors"
            >
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          )}
          {!isPassword && iconRight && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-t3 pointer-events-none">
              {iconRight}
            </div>
          )}
        </div>
        {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'
