import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  ClipboardCheck,
  Clock3,
  FileText,
  Users,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { adminService } from '../../services/adminService'
import DashboardHero from '../../components/ui/DashboardHero'
import { buttonClasses } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { cn, formatDate, formatDateTime, formatNumber } from '../../utils/format'

const PIPELINE = [
  { status: 'menunggu_verifikasi', label: 'Menunggu verifikasi' },
  { status: 'lolos_administrasi', label: 'Lolos administrasi' },
  { status: 'dalam_proses_seleksi', label: 'Dalam seleksi' },
  { status: 'lulus', label: 'Lulus' },
]

function ScheduleRow({ item, overdue }) {
  return (
    <li
      className={cn(
        'grid gap-1 border-l-2 py-3 pl-3',
        overdue ? 'border-amber-500' : 'border-brand-600',
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-900">{item.mahasiswa_nama || '-'}</span>
        <span className={cn(
          'rounded border px-1.5 py-0.5 text-2xs font-medium',
          overdue ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-brand-200 bg-brand-50 text-brand-700',
        )}>
          {overdue ? 'Terlewat' : 'Terjadwal'}
        </span>
      </div>
      <p className="text-xs text-slate-600">{item.lowongan_judul || '-'}</p>
      <p className="mt-0.5 text-xs text-slate-500">
        {formatDateTime(item.jadwal)} · {item.tahap || 'Seleksi'}
      </p>
    </li>
  )
}

export default function AdminDashboard() {
  const { data, loading, error, reload } = useApi(() => adminService.dashboard(), [])
  const { data: seleksiData } = useApi(
    () => adminService.seleksi({ per_page: 20 }),
    [],
  )

  if (loading) return <PageLoader label="Memuat workspace administrator..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const ringkasan = data?.ringkasan || {}
  const distribution = data?.status_distribution || []
  const recent = data?.recent_pendaftaran || []
  const lowongan = data?.lowongan_terbaru || []
  const count = (status) =>
    distribution.find((item) => item.status === status)?.jumlah || 0

  const pending = count('menunggu_verifikasi')
  const inSelection = count('lolos_administrasi') + count('dalam_proses_seleksi')
  const queue = recent.filter((item) =>
    ['menunggu_verifikasi', 'berkas_tidak_lengkap'].includes(item.status),
  )
  const schedules = (seleksiData?.items || []).filter(
    (item) => item.status !== 'selesai' && item.status !== 'dibatalkan',
  )
  const now = Date.now()
  const upcoming = schedules.filter(
    (item) => new Date(item.jadwal).getTime() >= now,
  )
  const overdue = schedules.filter(
    (item) => new Date(item.jadwal).getTime() < now,
  )
  const agenda = [...overdue, ...upcoming].slice(0, 5)

  return (
    <div>
      <DashboardHero
        eyebrow="Workspace Administrator"
        title="Kondisi rekrutmen saat ini"
        description="Pantau antrean verifikasi, jadwal seleksi, dan beban proses rekrutmen. Bagian yang memerlukan tindakan ditampilkan lebih awal."
      >
        <Link to="/admin/pendaftaran" className={buttonClasses({ size: 'sm' })}>
          <ClipboardCheck className="h-4 w-4" />
          Verifikasi pendaftaran
        </Link>
        <Link to="/admin/lowongan" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          <Briefcase className="h-4 w-4" />
          Kelola lowongan
        </Link>
      </DashboardHero>

      <div className="metric-strip grid-cols-2 lg:grid-cols-4">
        <div className="metric-cell">
          <span className="metric-label">Total pendaftar</span>
          <p className="metric-value">{formatNumber(ringkasan.total_pendaftar)}</p>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Lowongan aktif</span>
          <p className="metric-value">{formatNumber(ringkasan.lowongan_aktif)}</p>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Menunggu verifikasi</span>
          <p className="metric-value">{formatNumber(pending)}</p>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Dalam seleksi</span>
          <p className="metric-value">{formatNumber(inSelection)}</p>
        </div>
      </div>

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <p className="eyebrow">Alur rekrutmen</p>
            <h2 className="mt-1 text-base font-semibold text-slate-900">Posisi pendaftar dalam alur</h2>
          </div>
          <span className="text-xs text-slate-500">
            {formatNumber(ringkasan.total_pendaftar)} pendaftaran tercatat
          </span>
        </div>
        <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 border-x border-b border-slate-200 sm:grid-cols-4 sm:divide-y-0">
          {PIPELINE.map((stage) => (
            <div key={stage.status} className="min-w-0 px-4 py-4">
              <p className="truncate text-xs text-slate-600">{stage.label}</p>
              <p className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900">
                {formatNumber(count(stage.status))}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-10">
          <section>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <p className="eyebrow">Verifikasi berkas</p>
                <h2 className="mt-1 text-base font-semibold text-slate-900">Antrean pemeriksaan berkas</h2>
              </div>
              <Link
                to="/admin/pendaftaran"
                className="inline-flex min-h-8 items-center text-xs font-medium text-brand-600 hover:underline"
              >
                Buka semua pendaftaran
              </Link>
            </div>
            {queue.length === 0 ? (
              <p className="border-b border-slate-200 py-5 text-sm text-slate-500">
                Tidak ada pendaftaran yang menunggu verifikasi saat ini.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 border-b border-slate-200">
                {queue.map((item) => (
                  <Link
                    key={item.id}
                    to={`/admin/pendaftaran/${item.id}`}
                    className="flex flex-col gap-2 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">
                        {item.mahasiswa?.nama || '-'}
                        <span className="ml-2 font-mono text-2xs text-slate-500">
                          {item.mahasiswa?.nim}
                        </span>
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-600">
                        {item.lowongan?.judul || '-'}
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
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <p className="eyebrow">Aktivitas terbaru</p>
                <h2 className="mt-1 text-base font-semibold text-slate-900">Pendaftaran masuk</h2>
              </div>
              <Link
                to="/admin/pendaftaran"
                className="inline-flex min-h-8 items-center text-xs font-medium text-brand-600 hover:underline"
              >
                Lihat semua
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="border-b border-slate-200 py-5 text-sm text-slate-500">
                Belum ada pendaftaran masuk.
              </p>
            ) : (
              <>
              <div className="mobile-card-list">
                {recent.map((item) => (
                  <Link
                    key={item.id}
                    to={`/admin/pendaftaran/${item.id}`}
                    className="mobile-card-list-item"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900">{item.mahasiswa?.nama || '-'}</p>
                        <p className="text-xs text-slate-500">{item.mahasiswa?.nim || '-'}</p>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="truncate text-xs text-slate-600">{item.lowongan?.judul || '-'}</p>
                    <p className="font-mono text-2xs text-slate-500">
                      {formatDate(item.tanggal_daftar, { short: true })}
                    </p>
                  </Link>
                ))}
              </div>
              <TableWrapper className="hidden sm:block">
                <Table minWidth="42rem">
                  <THead>
                    <TR>
                      <TH>Mahasiswa</TH>
                      <TH>Lowongan</TH>
                      <TH>Tanggal</TH>
                      <TH>Status</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {recent.map((item) => (
                      <TR key={item.id}>
                        <TD>
                          <p className="font-medium text-slate-900">{item.mahasiswa?.nama || '-'}</p>
                          <p className="text-xs text-slate-500">{item.mahasiswa?.nim || '-'}</p>
                        </TD>
                        <TD>
                          <p className="max-w-[14rem] truncate text-sm text-slate-700">
                            {item.lowongan?.judul || '-'}
                          </p>
                          <p className="text-xs text-slate-500">{item.lowongan?.kode_lowongan || '-'}</p>
                        </TD>
                        <TD className="whitespace-nowrap text-xs">
                          {formatDate(item.tanggal_daftar, { short: true })}
                        </TD>
                        <TD><StatusBadge status={item.status} /></TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </TableWrapper>
              </>
            )}
          </section>
        </div>

        <div className="space-y-8">
          <section>
            <div className="border-b border-slate-200 pb-3">
              <p className="eyebrow">Jadwal seleksi</p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">Agenda mendatang</h2>
            </div>
            {agenda.length === 0 ? (
              <p className="py-5 text-sm text-slate-500">Belum ada jadwal seleksi aktif.</p>
            ) : (
              <>
                <ul className="divide-y divide-slate-100">
                  {agenda.map((item) => (
                    <ScheduleRow
                      key={item.id}
                      item={item}
                      overdue={new Date(item.jadwal).getTime() < now}
                    />
                  ))}
                </ul>
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  Jadwal terlewat menandakan penjadwalan ulang, bukan kegagalan kandidat.
                </p>
              </>
            )}
            <Link
              to="/admin/seleksi"
              className="mt-2 inline-flex min-h-8 items-center gap-1.5 text-xs font-medium text-brand-600 hover:underline"
            >
              Kelola jadwal seleksi
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>

          <section>
            <div className="border-b border-slate-200 pb-3">
              <p className="eyebrow">Lowongan aktif</p>
              <h2 className="mt-1 text-base font-semibold text-slate-900">Posisi yang sedang dibuka</h2>
            </div>
            {lowongan.length === 0 ? (
              <p className="py-5 text-sm text-slate-500">Belum ada lowongan dibuat.</p>
            ) : (
              <div className="divide-y divide-slate-200 border-b border-slate-200">
                {lowongan.map((item) => (
                  <Link
                    key={item.id}
                    to={`/admin/lowongan/${item.id}`}
                    className="block py-3.5 transition-colors hover:bg-slate-50"
                  >
                    <p className="text-sm font-medium text-slate-900">{item.judul}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.kode_lowongan} · {item.jumlah_pendaftar ?? 0} pendaftar · sisa kuota{' '}
                      {item.sisa_kuota ?? item.kuota}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <CalendarClock className="h-3 w-3" aria-hidden="true" />
                      Tutup {formatDate(item.periode_selesai, { short: true })}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="border border-slate-200 bg-slate-50 p-4">
            <p className="eyebrow">Aksi cepat</p>
            <div className="mt-3 grid gap-1 text-sm">
              <Link to="/admin/seleksi" className="flex min-h-11 items-center gap-2 py-1.5 hover:text-brand-700">
                <CalendarClock className="h-4 w-4 text-brand-600" aria-hidden="true" />
                Atur jadwal dan penugasan dosen
              </Link>
              <Link to="/admin/pengumuman" className="flex min-h-11 items-center gap-2 py-1.5 hover:text-brand-700">
                <Award className="h-4 w-4 text-brand-600" aria-hidden="true" />
                Publikasikan hasil seleksi
              </Link>
              <Link to="/admin/laporan" className="flex min-h-11 items-center gap-2 py-1.5 hover:text-brand-700">
                <FileText className="h-4 w-4 text-brand-600" aria-hidden="true" />
                Tinjau laporan rekrutmen
              </Link>
              <Link to="/admin/users" className="flex min-h-11 items-center gap-2 py-1.5 hover:text-brand-700">
                <Users className="h-4 w-4 text-brand-600" aria-hidden="true" />
                Kelola akun pengguna
              </Link>
            </div>
          </section>
        </div>
      </div>

      <p className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500">
        <Clock3 className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
        Data ditampilkan langsung dari database. Gunakan menu{' '}
        <Link to="/admin/users" className="inline-flex min-h-8 items-center font-medium text-brand-600 hover:underline">
          Akun Pengguna
        </Link>{' '}
        untuk mengelola status akun.
      </p>
    </div>
  )
}
