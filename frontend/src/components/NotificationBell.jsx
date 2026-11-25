import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, CheckCheck, Loader2, Megaphone } from 'lucide-react'
import { notifikasiService } from '../services/notifikasiService'
import { useAuth } from '../context/AuthContext'
import { formatRelative } from '../utils/format'

export default function NotificationBell() {
  const { role } = useAuth()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)
  const [loading, setLoading] = useState(false)
  const containerRef = useRef(null)
  const navigate = useNavigate()

  const load = async () => {
    setLoading(true)
    try {
      const res = await notifikasiService.list({ limit: 6 })
      setItems(res.data.items)
      setUnread(res.data.belum_dibaca)
    } catch {
      // Notification failures should not block navigation.
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    const handler = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleOpen = () => {
    setOpen((value) => !value)
    if (!open) load()
  }

  const handleItem = async (item) => {
    if (!item.is_read) {
      try {
        await notifikasiService.markRead(item.id)
        setUnread((value) => Math.max(0, value - 1))
        setItems((current) =>
          current.map((row) => (row.id === item.id ? { ...row, is_read: true } : row)),
        )
      } catch {
        // Ignore and still navigate.
      }
    }
    setOpen(false)
    if (item.link) navigate(item.link)
  }

  const markAll = async () => {
    try {
      await notifikasiService.markAllRead()
      setUnread(0)
      setItems((current) => current.map((row) => ({ ...row, is_read: true })))
    } catch {
      // Ignore.
    }
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleOpen}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
        aria-label="Notifikasi"
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card animate-scale-in">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Notifikasi</p>
              <p className="text-xs text-slate-500">{unread} belum dibaca</p>
            </div>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAll}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-600 transition hover:bg-brand-50"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Tandai semua
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Bell className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-medium text-slate-700">
                  Belum ada notifikasi
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Informasi terbaru akan muncul di sini.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItem(item)}
                  className="flex w-full items-start gap-3 border-b border-slate-50 px-4 py-3 text-left transition hover:bg-slate-50"
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      item.tipe === 'success'
                        ? 'bg-emerald-50 text-emerald-600'
                        : item.tipe === 'warning'
                          ? 'bg-amber-50 text-amber-600'
                          : item.tipe === 'danger'
                            ? 'bg-red-50 text-red-600'
                            : 'bg-brand-50 text-brand-600'
                    }`}
                  >
                    <Megaphone className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-800">
                        {item.judul}
                      </span>
                      {!item.is_read && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                      )}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-slate-500">
                      {item.pesan}
                    </span>
                    <span className="mt-1 block text-[11px] text-slate-400">
                      {formatRelative(item.created_at)}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>

          <Link
            to={`/${role}/notifikasi`}
            onClick={() => setOpen(false)}
            className="block border-t border-slate-100 px-4 py-3 text-center text-xs font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            Lihat semua notifikasi
          </Link>
        </div>
      )}
    </div>
  )
}
