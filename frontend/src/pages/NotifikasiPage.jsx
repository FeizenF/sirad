import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bell,
  CheckCheck,
  ExternalLink,
  Megaphone,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { notifikasiService } from '../services/notifikasiService'
import useApi from '../hooks/useApi'
import PageHeader from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import { PageLoader } from '../components/ui/Loading'
import Badge from '../components/ui/Badge'
import { cn, formatRelative } from '../utils/format'

const TONES = {
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-600',
  danger: 'bg-red-50 text-red-600',
  info: 'bg-brand-50 text-brand-600',
}

export default function NotifikasiPage() {
  const { role } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApi(
    () => notifikasiService.list({ limit: 100 }),
    [],
  )
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('all')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (data?.items) setItems(data.items)
  }, [data])

  const unread = items.filter((item) => !item.is_read).length
  const visible = filter === 'unread' ? items.filter((item) => !item.is_read) : items

  const markRead = async (item, navigateAfter = false) => {
    if (!item.is_read) {
      try {
        await notifikasiService.markRead(item.id)
        setItems((current) =>
          current.map((row) => (row.id === item.id ? { ...row, is_read: true } : row)),
        )
      } catch {
        toast.error('Gagal menandai notifikasi.')
        return
      }
    }
    if (navigateAfter && item.link) navigate(item.link)
  }

  const markAll = async () => {
    setBusy(true)
    try {
      await notifikasiService.markAllRead()
      setItems((current) => current.map((item) => ({ ...item, is_read: true })))
      toast.success('Semua notifikasi ditandai telah dibaca.')
    } catch {
      toast.error('Gagal menandai semua notifikasi.')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (item) => {
    try {
      await notifikasiService.remove(item.id)
      setItems((current) => current.filter((row) => row.id !== item.id))
      toast.success('Notifikasi dihapus.')
    } catch {
      toast.error('Gagal menghapus notifikasi.')
    }
  }

  if (loading) return <PageLoader label="Memuat notifikasi..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  return (
    <div>
      <PageHeader
        title="Notifikasi"
        description="Pantau informasi terbaru terkait pendaftaran, seleksi, dan hasil rekrutmen."
        breadcrumb={[
          { label: role === 'admin' ? 'Dashboard' : 'Dashboard', to: `/${role}` },
          { label: 'Notifikasi' },
        ]}
        actions={
          unread > 0 && (
            <Button variant="secondary" icon={CheckCheck} onClick={markAll} loading={busy}>
              Tandai semua dibaca
            </Button>
          )
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={cn(
            'rounded-xl px-3.5 py-2 text-sm font-semibold transition',
            filter === 'all'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
          )}
        >
          Semua ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={cn(
            'rounded-xl px-3.5 py-2 text-sm font-semibold transition',
            filter === 'unread'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
          )}
        >
          Belum dibaca ({unread})
        </button>
      </div>

      <Card className="overflow-hidden">
        {visible.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={filter === 'unread' ? 'Tidak ada notifikasi baru' : 'Belum ada notifikasi'}
            description="Notifikasi akan muncul ketika ada perubahan status atau informasi baru."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((item) => (
              <li
                key={item.id}
                className={cn(
                  'flex gap-4 px-5 py-4 transition',
                  item.is_read ? 'bg-white' : 'bg-brand-50/30',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    TONES[item.tipe] || TONES.info,
                  )}
                >
                  <Megaphone className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {item.judul}
                      </p>
                      {!item.is_read && <Badge tone="brand">Baru</Badge>}
                    </div>
                    <p className="text-xs text-slate-400">
                      {formatRelative(item.created_at)}
                    </p>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {item.pesan}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {item.link && (
                      <Button
                        size="xs"
                        variant="outline"
                        icon={ExternalLink}
                        onClick={() => markRead(item, true)}
                      >
                        Lihat detail
                      </Button>
                    )}
                    {!item.is_read && (
                      <Button
                        size="xs"
                        variant="ghost"
                        icon={CheckCheck}
                        onClick={() => markRead(item)}
                      >
                        Tandai dibaca
                      </Button>
                    )}
                    <Button
                      size="xs"
                      variant="ghost"
                      icon={Trash2}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => remove(item)}
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <p className="mt-4 text-xs text-slate-500">
        Ingin melihat semua lowongan?{' '}
        <Link to={`/${role}/lowongan`} className="font-semibold text-brand-600 hover:underline">
          Buka halaman lowongan
        </Link>
        .
      </p>
    </div>
  )
}
