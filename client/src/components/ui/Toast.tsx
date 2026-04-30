import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'

type ToastType = 'success' | 'error' | 'info'
interface ToastItem { id: string; message: string; type: ToastType }

const ToastCtx = createContext<{ show: (msg: string, type?: ToastType) => void }>({ show: () => {} })
export const useToast = () => useContext(ToastCtx)

let _show: ((msg: string, type?: ToastType) => void) | null = null
export const toast = {
  success: (m: string) => _show?.(m, 'success'),
  error: (m: string) => _show?.(m, 'error'),
  info: (m: string) => _show?.(m, 'info'),
}

const icons = { success: CheckCircle, error: AlertCircle, info: Info }
const styles = {
  success: 'bg-surface border-success/30 text-success',
  error: 'bg-surface border-danger/30 text-danger',
  info: 'bg-surface border-primary/30 text-primary',
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([])

  const show = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setItems(p => [...p, { id, message, type }])
    setTimeout(() => setItems(p => p.filter(t => t.id !== id)), 3500)
  }, [])

  useEffect(() => { _show = show; return () => { _show = null } }, [show])

  return (
    <ToastCtx.Provider value={{ show }}>
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {items.map(t => {
          const Icon = icons[t.type]
          return (
            <div
              key={t.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-modal min-w-[260px] max-w-sm pointer-events-auto ${styles[t.type]}`}
              style={{ animation: 'toastIn 0.25s ease' }}
            >
              <Icon size={16} className="flex-shrink-0" />
              <p className="text-sm font-medium text-t1 flex-1">{t.message}</p>
              <button onClick={() => setItems(p => p.filter(x => x.id !== t.id))} className="text-t3 hover:text-t1 transition-colors">
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
      <style>{`@keyframes toastIn { from { opacity:0; transform:translateX(16px); } to { opacity:1; transform:translateX(0); } }`}</style>
    </ToastCtx.Provider>
  )
}
