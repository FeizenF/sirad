import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  Briefcase,
  CalendarDays,
  Check,
  FileText,
  Megaphone,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import useApi from '../../hooks/useApi'
import { mahasiswaService } from '../../services/mahasiswaService'
import { publicService } from '../../services/publicService'
import DashboardHero from '../../components/ui/DashboardHero'
import { buttonClasses } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { formatDate, formatNumber, formatRelative } from '../../utils/format'

const SELEKSI_STATUS = ['lolos_administrasi', 'dalam_proses_seleksi']
const HASIL_STATUS = ['lulus', 'tidak_lulus']

function ApplicationTimeline({ item }) {
  if (!item) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm font-medium text-slate-700">Belum ada lamaran yang dipantau.</p>
        <p className="mt-1 text-sm text-slate-500">
          Pilih lowongan untuk mulai melihat progres seleksi Anda.
        </p>
        <Link to="/mahasiswa/lowongan" className={buttonClasses({ size: 'sm', className: 'mt-4' })}>
          Lihat lowongan
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    )
  }

  const verified = Boolean(item.verified_at)
  const inSelection = SELEKSI_STATUS.includes(item.status)
  const published = HASIL_STATUS.includes(item.status)
  const steps = [
    {
      label: 'Pendaftaran dikirim',
      detail: formatDate(item.tanggal_daftar, { short: true }),
      done: true,
    },
    {
      label: 'Berkas diverifikasi',
      detail: verified ? formatDate(item.verified_at, { short: true }) : 'Menunggu verifikasi admin',
      done: verified,
    },
    {
      label: 'Seleksi dan penilaian',
      detail: inSelection || published ? 'Administrasi lolos, seleksi berjalan' : 'Belum dimulai',
      done: inSelection || published,
    },
    {
      label: 'Pengumuman hasil',
      detail: published ? 'Hasil telah dipublikasikan' : 'Belum dipublikasikan',
      done: published,
    },
  ]

  return (
    <ol className="mt-5 border-t border-slate-200 pt-4">
      {steps.map((step, index) => (
        <li key={step.label} className="relative flex gap-4 pb-5 last:pb-0">
          {index < steps.length - 1 && (
            <span className="absolute left-[9px] top-5 h-[calc(100%-1.25rem)] w-px bg-slate-200" aria-hidden="true" />
          )}
          <span
            className={`relative z-10 mt-0.5 flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border ${
              step.done
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-slate-300 bg-white text-slate-400'
            }`}
            aria-hidden="true"
          >
            {step.done ? <Check className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />}
          </span>
          <div className="min-w-0">
            <p className={`text-sm font-medium ${step.done ? 'text-slate-900' : 'text-slate-500'}`}>
              {step.label}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{step.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export default function MahasiswaDashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi(
    () => mahasiswaService.dashboard(),
    [],
  )
  const { data: lowonganData } = useApi(
    () => publicService.lowongan({ per_page: 3 }),
    [],
  )

  if (loading) return <PageLoader label="Memuat dashboard mahasiswa..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const ringkasan = data?.ringkasan || {}
  const pendaftaran = data?.pendaftaran_terbaru || []
  const pengumuman = data?.pengumuman_terbaru || []
  const lowongan = lowonganData?.items || []
  const latest = pendaftaran[0]

  return (
    <div>
      <DashboardHero
        eyebrow="Dashboard Mahasiswa"
        title={`Selamat datang, ${user?.nama?.split(' ')[0] || 'Mahasiswa'}`}
        description="Lihat status lamaran terbaru Anda, cek tahap seleksi berikutnya, dan temukan lowongan yang masih dibuka."
      >
        <Link to="/mahasiswa/lowongan" className={buttonClasses({ size: 'sm' })}>
          <Briefcase className="h-4 w-4" />
          Cari Lowongan
        </Link>
        <Link to="/mahasiswa/pendaftaran" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          Lamaran Saya
        </Link>
      </DashboardHero>

      <div className="metric-strip grid-cols-2 lg:grid-cols-4">
        <div className="metric-cell">
          <span className="metric-label">Lowongan dibuka</span>
          <p className="metric-value">{formatNumber(ringkasan.lowongan_aktif)}</p>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Lamaran saya</span>
          <p className="metric-value">{formatNumber(ringkasan.total_pendaftaran)}</p>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Sedang diproses</span>
          <p className="metric-value">{formatNumber(ringkasan.sedang_diproses)}</p>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Notifikasi baru</span>
          <p className="metric-value">{formatNumber(ringkasan.notifikasi_belum_dibaca)}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="surface p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Status lamaran terbaru</p>
              <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-900">
                {latest?.lowongan?.judul || 'Belum ada pendaftaran'}
              </h2>
              {latest && (
                <p className="mt-1 font-mono text-2xs uppercase tracking-wide text-slate-500">
                  {latest.lowongan?.kode_lowongan}
                </p>
              )}
            </div>
            {latest && <StatusBadge status={latest.status} />}
          </div>

          <ApplicationTimeline item={latest} />

          {latest && (
            <div className="mt-2 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-4">
              <Link
                to={`/mahasiswa/pendaftaran/${latest.id}`}
                className="inline-flex min-h-8 items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline"
              >
                Buka detail lamaran
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="text-xs text-slate-500">
                Dikirim {formatDate(latest.tanggal_daftar, { short: true })}
              </span>
            </div>
          )}
        </section>

        <section>
          <div className="border-b border-slate-200 pb-3">
            <p className="eyebrow">Yang perlu Anda lakukan</p>
          </div>
          <div className="divide-y divide-slate-200 border-b border-slate-200">
            {[
              {
                to: '/mahasiswa/profil',
                icon: UserRound,
                title: 'Periksa profil akademik',
                text: 'Pastikan NIM, program studi, dan IPK sesuai data terbaru.',
              },
              {
                to: '/mahasiswa/lowongan',
                icon: Briefcase,
                title: 'Lihat lowongan aktif',
                text: `${formatNumber(ringkasan.lowongan_aktif)} posisi sedang dibuka.`,
              },
              {
                to: '/mahasiswa/notifikasi',
                icon: Bell,
                title: 'Baca notifikasi',
                text: `${formatNumber(ringkasan.notifikasi_belum_dibaca)} notifikasi belum dibaca.`,
              },
            ].map((item) => (
              <Link
                key={item.title}
                to={item.to}
                className="group flex gap-3 py-4 transition-colors hover:bg-slate-50"
              >
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{item.text}</p>
                </div>
                <ArrowRight className="ml-auto mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-brand-600" aria-hidden="true" />
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Status seleksi hanya berubah setelah admin atau dosen yang berwenang memperbarui data.
          </p>
        </section>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section>
          <div className="flex items-end justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <p className="eyebrow">Aktivitas lamaran</p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">Riwayat pendaftaran terbaru</h2>
            </div>
            <Link
              to="/mahasiswa/pendaftaran"
              className="inline-flex min-h-8 items-center text-xs font-medium text-brand-600 hover:underline"
            >
              Lihat semua
            </Link>
          </div>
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
            <div className="divide-y divide-slate-200 border-b border-slate-200">
              {pendaftaran.map((item) => (
                <Link
                  key={item.id}
                  to={`/mahasiswa/pendaftaran/${item.id}`}
                  className="flex flex-col gap-2 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {item.lowongan?.judul}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono">{item.lowongan?.kode_lowongan}</span>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" aria-hidden="true" />
                        {formatDate(item.tanggal_daftar, { short: true })}
                      </span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <StatusBadge status={item.status} />
                    <ArrowRight className="h-4 w-4 text-slate-300" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="border-b border-slate-200 pb-3">
            <p className="eyebrow">Lowongan tersedia</p>
            <h2 className="mt-1 text-base font-semibold text-slate-900">Kesempatan yang masih dibuka</h2>
          </div>
          {lowongan.length === 0 ? (
            <p className="py-5 text-sm text-slate-500">Belum ada lowongan aktif saat ini.</p>
          ) : (
            <div className="divide-y divide-slate-200 border-b border-slate-200">
              {lowongan.map((item) => (
                <Link
                  key={item.id}
                  to={`/mahasiswa/lowongan/${item.id}`}
                  className="block py-4 transition-colors hover:bg-slate-50"
                >
                  <p className="text-sm font-medium text-slate-900">{item.judul}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.program_studi} · {item.kuota} kuota · tutup{' '}
                    {formatDate(item.periode_selesai, { short: true })}
                  </p>
                </Link>
              ))}
            </div>
          )}
          <Link
            to="/mahasiswa/lowongan"
            className="mt-2 inline-flex min-h-8 items-center gap-1.5 text-xs font-medium text-brand-600 hover:underline"
          >
            Semua lowongan
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      </div>

      {pengumuman.length > 0 && (
        <section className="mt-10">
          <div className="border-b border-slate-200 pb-3">
            <p className="eyebrow">Pengumuman</p>
          </div>
          <div className="divide-y divide-slate-200 border-b border-slate-200">
            {pengumuman.map((item) => (
              <article key={item.id} className="py-4">
                <div className="flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-brand-600" aria-hidden="true" />
                  <h3 className="text-sm font-medium text-slate-900">{item.judul}</h3>
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">{item.isi}</p>
                <p className="mt-1 text-xs text-slate-500">{formatRelative(item.published_at)}</p>
              </article>
            ))}
          </div>
          <Link to="/mahasiswa/hasil" className="mt-2 inline-flex min-h-8 items-center text-xs font-medium text-brand-600 hover:underline">
            Hasil seleksi
          </Link>
        </section>
      )}
    </div>
  )
}
