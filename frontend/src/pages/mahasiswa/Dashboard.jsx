import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  CalendarClock,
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
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import Stepper from '../../components/ui/Stepper'
import { formatDate, formatRelative } from '../../utils/format'

const SELEKSI_STATUS = ['lolos_administrasi', 'dalam_proses_seleksi']
const HASIL_STATUS = ['lulus', 'tidak_lulus']

function nextStep(item) {
  if (!item) return 'Pilih lowongan, lalu kirim pendaftaran.'
  if (HASIL_STATUS.includes(item.status)) return 'Buka hasil seleksi setelah diumumkan.'
  if (SELEKSI_STATUS.includes(item.status)) return 'Menunggu penilaian dosen dan pengumuman.'
  if (item.verified_at) return 'Menunggu tahap seleksi berikutnya.'
  return 'Menunggu verifikasi berkas dari admin.'
}

function ApplicationTimeline({ item }) {
  if (!item) {
    return (
      <div className="mt-5 border-t border-slate-200 pt-4">
        <p className="text-sm text-slate-600">
          Belum ada lamaran yang dipantau. Mulai dari lowongan yang sedang dibuka.
        </p>
      </div>
    )
  }

  const verified = Boolean(item.verified_at)
  const inSelection = SELEKSI_STATUS.includes(item.status)
  const published = HASIL_STATUS.includes(item.status)
  const current = published ? 5 : inSelection ? 4 : verified ? 2 : 1

  return (
    <div className="mt-5 border-t border-slate-200 pt-4">
      <Stepper current={current} />
      <p className="mt-4 border-l-2 border-brand-500 pl-3 text-sm text-slate-600">
        Langkah berikutnya: {nextStep(item)}
      </p>
      <p className="mt-2 text-xs text-slate-500">
        Dikirim {formatDate(item.tanggal_daftar, { short: true })}
        {verified && ` · Diverifikasi ${formatDate(item.verified_at, { short: true })}`}
      </p>
    </div>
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
  const { data: profilData } = useApi(() => mahasiswaService.profil(), [])

  if (loading) return <PageLoader label="Memuat ringkasan mahasiswa..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const pendaftaran = data?.pendaftaran_terbaru || []
  const pengumuman = data?.pengumuman_terbaru || []
  const lowongan = (lowonganData?.items || []).slice(0, 3)
  const jadwal = data?.jadwal_terdekat || null
  const latest = pendaftaran[0]
  const profilLengkap = Boolean(
    profilData?.fakultas && profilData?.no_hp && profilData?.alamat,
  )
  const butuhTindakan = !latest || !profilLengkap

  return (
    <div>
      <DashboardHero
        eyebrow="Ringkasan Mahasiswa"
        title={`Selamat datang, ${user?.nama?.split(' ')[0] || 'Mahasiswa'}`}
        description="Pantau lamaran Anda dan temukan lowongan yang masih dibuka."
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <section className="surface p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                  {latest?.lowongan?.judul || 'Belum ada lamaran'}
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

            {butuhTindakan && (
              <div className="mt-4 border-t border-slate-200 pt-4">
                <h3 className="text-sm font-semibold text-slate-800">
                  Yang perlu Anda lakukan
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {!profilLengkap && (
                    <Link
                      to="/mahasiswa/profil"
                      className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                    >
                      <UserRound className="h-4 w-4" />
                      Lengkapi profil
                    </Link>
                  )}
                  {!latest && (
                    <Link
                      to="/mahasiswa/lowongan"
                      className={buttonClasses({ size: 'sm' })}
                    >
                      <Briefcase className="h-4 w-4" />
                      Pilih lowongan
                    </Link>
                  )}
                </div>
              </div>
            )}

            {latest && (
              <div className="mt-4 border-t border-slate-200 pt-4">
                <Link
                  to={`/mahasiswa/pendaftaran/${latest.id}`}
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline"
                >
                  Buka detail lamaran
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </section>

          {jadwal && (
            <section className="border-y border-slate-200 py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Jadwal seleksi terdekat
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {jadwal.tahap || 'Seleksi'} · {formatDate(jadwal.tanggal, { short: true })}
                  </p>
                </div>
                <CalendarClock className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
              </div>
            </section>
          )}

          <section>
            <h2 className="border-b border-slate-200 pb-3 text-base font-semibold text-slate-900">
              Lowongan tersedia
            </h2>
            {lowongan.length === 0 ? (
              <p className="py-5 text-sm text-slate-500">
                Belum ada lowongan aktif saat ini.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 border-b border-slate-200">
                {lowongan.map((item) => (
                  <Link
                    key={item.id}
                    to={`/mahasiswa/lowongan/${item.id}`}
                    className="flex min-h-11 items-center justify-between gap-3 py-4 transition-colors hover:bg-slate-50"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-slate-900">
                        {item.judul}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <FileText className="h-3 w-3" aria-hidden="true" />
                        {item.program_studi}
                        {item.kuota > 0 && ` · ${item.kuota} kuota`} · tutup{' '}
                        {formatDate(item.periode_selesai, { short: true })}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
            <Link
              to="/mahasiswa/lowongan"
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-brand-600 hover:underline"
            >
              Semua lowongan
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </div>

        {pengumuman.length > 0 && (
          <section>
            <h2 className="border-b border-slate-200 pb-3 text-base font-semibold text-slate-900">
              Pengumuman terbaru
            </h2>
            <div className="divide-y divide-slate-200 border-b border-slate-200">
              {pengumuman.map((item) => (
                <article key={item.id} className="py-4">
                  <div className="flex items-center gap-2">
                    <Megaphone className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                    <h3 className="text-sm font-medium text-slate-900">{item.judul}</h3>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {item.isi}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatRelative(item.published_at)}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
