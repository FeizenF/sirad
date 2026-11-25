import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Bell,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  Megaphone,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import useApi from '../../hooks/useApi'
import { mahasiswaService } from '../../services/mahasiswaService'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import Button, { buttonClasses } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { formatDate, formatRelative, STATUS_META } from '../../utils/format'

export default function MahasiswaDashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi(
    () => mahasiswaService.dashboard(),
    [],
  )

  if (loading) return <PageLoader label="Memuat dashboard mahasiswa..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const ringkasan = data?.ringkasan || {}
  const distribution = data?.status_distribution || []
  const pendaftaran = data?.pendaftaran_terbaru || []
  const pengumuman = data?.pengumuman_terbaru || []
  const total = ringkasan.total_pendaftaran || 0

  return (
    <div>
      <div className="mb-6 overflow-hidden rounded-2xl bg-navy-800 p-6 text-white shadow-card sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-brand-200">
              <Sparkles className="h-3.5 w-3.5" />
              Dashboard Mahasiswa
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">
              Selamat datang, {user?.nama?.split(' ')[0]}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              Pantau lowongan, kelengkapan berkas, dan perkembangan seleksi Anda di
              satu tempat.
            </p>
          </div>
          <Link
            to="/mahasiswa/lowongan"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-navy-800 transition hover:bg-slate-100"
          >
            <Briefcase className="h-4 w-4" />
            Jelajahi Lowongan
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Briefcase}
          label="Lowongan Aktif"
          value={ringkasan.lowongan_aktif ?? 0}
          hint="Periode pendaftaran sedang dibuka"
          tone="brand"
        />
        <StatCard
          icon={FileText}
          label="Pendaftaran Saya"
          value={ringkasan.total_pendaftaran ?? 0}
          hint="Total lowongan yang Anda ikuti"
          tone="navy"
        />
        <StatCard
          icon={ClipboardList}
          label="Sedang Diproses"
          value={ringkasan.sedang_diproses ?? 0}
          hint="Menunggu verifikasi atau seleksi"
          tone="warning"
        />
        <StatCard
          icon={Award}
          label="Dinyatakan Lulus"
          value={ringkasan.lulus ?? 0}
          hint="Hasil seleksi yang telah dipublikasikan"
          tone="success"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Pendaftaran Terbaru"
            description="Status terakhir dari pendaftaran yang Anda kirim."
            icon={FileText}
            action={
              <Link
                to="/mahasiswa/pendaftaran"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
              >
                Lihat semua <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {pendaftaran.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Belum ada pendaftaran"
              description="Mulai dengan melihat lowongan asisten dosen yang sedang dibuka."
              action={
                <Link to="/mahasiswa/lowongan" className={buttonClasses({ size: 'sm' })}>
                  Lihat Lowongan
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {pendaftaran.map((item) => (
                <Link
                  key={item.id}
                  to={`/mahasiswa/pendaftaran/${item.id}`}
                  className="flex flex-col gap-3 px-5 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {item.lowongan?.judul}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{item.lowongan?.kode_lowongan}</span>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {formatDate(item.tanggal_daftar, { short: true })}
                      </span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <StatusBadge status={item.status} />
                    <ArrowRight className="h-4 w-4 text-slate-300" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Distribusi Status" icon={ClipboardList} />
            <CardBody className="space-y-3">
              {total === 0 ? (
                <p className="text-sm text-slate-500">
                  Belum ada data status pendaftaran.
                </p>
              ) : (
                distribution.map((item) => {
                  const percent = Math.round((item.jumlah / total) * 100)
                  const meta = STATUS_META[item.status] || { tone: 'neutral' }
                  return (
                    <div key={item.status}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                        <span className="truncate text-slate-600">{item.label}</span>
                        <span className="font-semibold text-slate-800">{item.jumlah}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            meta.tone === 'success'
                              ? 'bg-emerald-500'
                              : meta.tone === 'danger'
                                ? 'bg-red-500'
                                : meta.tone === 'warning'
                                  ? 'bg-amber-500'
                                  : meta.tone === 'brand'
                                    ? 'bg-brand-500'
                                    : 'bg-sky-500'
                          }`}
                          style={{ width: `${Math.max(percent, item.jumlah > 0 ? 4 : 0)}%` }}
                        />
                      </div>
                    </div>
                  )
                })
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Pengumuman"
              icon={Megaphone}
              action={
                <Link to="/mahasiswa/hasil" className="text-xs font-semibold text-brand-600 hover:underline">
                  Hasil seleksi
                </Link>
              }
            />
            <CardBody>
              {pengumuman.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Belum ada pengumuman hasil seleksi yang dipublikasikan.
                </p>
              ) : (
                <div className="space-y-4">
                  {pengumuman.map((item) => (
                    <div key={item.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                      <p className="text-sm font-semibold text-slate-800">{item.judul}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {item.isi}
                      </p>
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        {formatRelative(item.published_at)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            to: '/mahasiswa/profil',
            icon: UserRound,
            title: 'Lengkapi profil',
            text: 'Pastikan data akademik dan kontak Anda selalu terbaru.',
          },
          {
            to: '/mahasiswa/lowongan',
            icon: CheckCircle2,
            title: 'Cari lowongan',
            text: 'Temukan kesempatan yang sesuai dengan program studi Anda.',
          },
          {
            to: '/mahasiswa/notifikasi',
            icon: Bell,
            title: 'Cek notifikasi',
            text: 'Dapatkan informasi perubahan status secara langsung.',
          },
        ].map((item) => (
          <Link
            key={item.title}
            to={item.to}
            className="surface flex items-start gap-3 p-4 transition hover:border-brand-200 hover:shadow-card"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <item.icon className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800">{item.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{item.text}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
