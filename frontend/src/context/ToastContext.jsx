import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const TONE = {
  success: {
    icon: CheckCircle2,
    className: 'border-emerald-200 bg-white',
    iconClass: 'text-emerald-600',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: AlertCircle,
    className: 'border-red-200 bg-white',
    iconClass: 'text-red-600',
    bar: 'bg-red-500',
  },
  warning: {
    icon: AlertTriangle,
    className: 'border-amber-200 bg-white',
    iconClass: 'text-amber-600',
    bar: 'bg-amber-500',
  },
  info: {
    icon: Info,
    className: 'border-blue-200 bg-white',
    iconClass: 'text-blue-600',
    bar: 'bg-blue-500',
  },
}

function ToastItem({ item, onClose }) {
  const tone = TONE[item.tone] || TONE.info
  const Icon = tone.icon

  useEffect(() => {
    const timer = setTimeout(() => onClose(item.id), 4500)
    return () => clearTimeout(timer)
  }, [item.id, onClose])

  return (
    <div
      className={`pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-xl border p-4 shadow-card animate-slide-in ${tone.className}`}
      role="status"
    >
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${tone.iconClass}`} />
        <div className="min-w-0 flex-1">
          {item.title && (
            <p className="text-sm font-semibold text-slate-900">{item.title}</p>
          )}
          <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{item.message}</p>
        </div>
        <button
          type="button"
          onClick={() => onClose(item.id)}
          className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Tutup notifikasi"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <span className={`absolute inset-y-0 left-0 w-1 ${tone.bar}`} />
    </div>
  )
}

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])

  const remove = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const push = useCallback((tone, message, title) => {
    if (!message) return
    setItems((current) => [
      ...current.slice(-3),
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        tone,
        message,
        title,
      },
    ])
  }, [])

  const toast = useMemo(
    () => ({
      success: (message, title) => push('success', message, title),
      error: (message, title) => push('error', message, title),
      warning: (message, title) => push('warning', message, title),
      info: (message, title) => push('info', message, title),
      remove,
    }),
    [push, remove],
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-full max-w-sm flex-col gap-2 sm:right-6 sm:top-6">
        {items.map((item) => (
          <ToastItem key={item.id} item={item} onClose={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast harus digunakan di dalam ToastProvider')
  return context
}
