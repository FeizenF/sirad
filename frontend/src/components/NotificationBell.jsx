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
    <div ref={containerRef}>
      <button
        type="button"
        onClick={handleOpen}
        className="dash-theme-button relative"
        aria-label="Notifikasi"
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-2xs font-semibold text-white ring-2 ring-[var(--dash-solid)]">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="dash-topbar absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-[12px] animate-scale-in">
          <div className="dash-divider flex items-center justify-between border-b px-4 py-3">
            <div>
              <p className="dash-title">Notifikasi</p>
              <p className="dash-muted">{unread} belum dibaca</p>
            </div>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAll}
                className="inline-flex min-h-11 items-center gap-1 rounded-[8px] px-2 text-xs font-semibold text-[var(--dash-accent)] transition hover:bg-[var(--dash-accent-soft)]"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Tandai semua
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--dash-accent)]" />
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[var(--dash-accent-soft)] text-[var(--dash-ink-muted)]">
                  <Bell className="h-5 w-5" />
                </span>
                <p className="dash-title mt-3">Belum ada notifikasi</p>
                <p className="dash-muted mt-1">Informasi terbaru akan muncul di sini.</p>
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItem(item)}
                  className="dash-divider flex w-full items-start gap-3 border-b px-4 py-3 text-left transition hover:bg-[var(--dash-accent-soft)]"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--dash-accent-soft)] text-[var(--dash-accent)]">
                    <Megaphone className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="dash-title">{item.judul}</span>
                      {!item.is_read && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--dash-accent)]" />
                      )}
                    </span>
                    <span className="dash-muted mt-0.5 line-clamp-2 block leading-relaxed">
                      {item.pesan}
                    </span>
                    <span className="dash-muted mt-1 block">{formatRelative(item.created_at)}</span>
                  </span>
                </button>
              ))
            )}
          </div>

          <Link
            to={`/${role}/notifikasi`}
            onClick={() => setOpen(false)}
            className="dash-divider block border-t px-4 py-3 text-center text-xs font-semibold text-[var(--dash-accent)] transition hover:bg-[var(--dash-accent-soft)]"
          >
            Lihat semua notifikasi
          </Link>
        </div>
      )}
    </div>
  )
}
