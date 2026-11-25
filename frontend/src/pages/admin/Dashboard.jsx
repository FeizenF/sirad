import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarDays,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Megaphone,
  TrendingUp,
  Users,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { adminService } from '../../services/adminService'
import StatCard from '../../components/ui/StatCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import { LowonganStatusBadge, StatusBadge } from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { buttonClasses } from '../../components/ui/Button'
import { cn, formatDate, formatNumber, STATUS_META } from '../../utils/format'

export default function AdminDashboard() {
  const { data, loading, error, reload } = useApi(() => adminService.dashboard(), [])

  if (loading) return <PageLoader label="Memuat dashboard admin..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const ringkasan = data?.ringkasan || {}
  const distribution = data?.status_distribution || []
  const recent = data?.recent_pendaftaran || []
  const lowongan = data?.lowongan_terbaru || []
  const bulanan = data?.pendaftar_bulanan || []
  const totalStatus = distribution.reduce((sum, item) => sum + item.jumlah, 0)
  const maxBulanan = Math.max(...bulanan.map((item) => item.jumlah), 1)

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-navy-800 p-6 text-white shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-brand-200">
            <ClipboardCheck className="h-3.5 w-3.5" />
            Panel Administrator
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">Ringkasan Rekrutmen</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Pantau seluruh proses rekrutmen asisten dosen, mulai dari pendaftaran,
            verifikasi berkas, seleksi, hingga pengumuman hasil.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/pendaftaran"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-navy-800 transition hover:bg-slate-100"
          >
            <FileText className="h-4 w-4" />
            Verifikasi Pendaftaran
          </Link>
          <Link
            to="/admin/lowongan"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <Briefcase className="h-4 w-4" />
            Kelola Lowongan
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={Users}
          label="Total Mahasiswa"
          value={formatNumber(ringkasan.total_mahasiswa)}
          hint="Akun mahasiswa terdaftar"
          tone="brand"
        />
        <StatCard
          icon={GraduationCap}
          label="Total Dosen"
          value={formatNumber(ringkasan.total_dosen)}
          hint="Dosen penilai terdaftar"
          tone="navy"
        />
        <StatCard
          icon={Briefcase}
          label="Lowongan Aktif"
          value={formatNumber(ringkasan.lowongan_aktif)}
          hint="Periode pendaftaran sedang dibuka"
          tone="info"
        />
        <StatCard
          icon={FileText}
          label="Total Pendaftar"
          value={formatNumber(ringkasan.total_pendaftar)}
          hint="Seluruh pendaftaran masuk"
          tone="warning"
        />
        <StatCard
          icon={Award}
          label="Dinyatakan Lulus"
          value={formatNumber(ringkasan.total_lulus)}
          hint="Hasil seleksi selesai"
          tone="success"
        />
        <StatCard
          icon={TrendingUp}
          label="Pendaftar Bulan Ini"
          value={formatNumber(ringkasan.pendaftar_bulan_ini)}
          hint="Pendaftaran pada bulan berjalan"
          tone="brand"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Tren Pendaftar"
            description="Jumlah pendaftaran pada enam bulan terakhir."
            icon={TrendingUp}
          />
          <CardBody>
            {bulanan.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada data pendaftaran.</p>
            ) : (
              <div className="flex h-52 items-end gap-3 sm:gap-5">
                {bulanan.map((item) => (
                  <div key={item.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      {item.jumlah}
                    </span>
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className="w-full rounded-t-lg bg-brand-500/80 transition hover:bg-brand-600"
                        style={{
                          height: `${Math.max((item.jumlah / maxBulanan) * 100, item.jumlah > 0 ? 6 : 2)}%`,
                        }}
                        title={`${item.label}: ${item.jumlah} pendaftar`}
                      />
                    </div>
                    <span className="w-full truncate text-center text-[11px] text-slate-500">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Distribusi Status" icon={ClipboardCheck} />
          <CardBody className="space-y-3">
            {totalStatus === 0 ? (
              <p className="text-sm text-slate-500">Belum ada pendaftaran.</p>
            ) : (
              distribution.map((item) => {
                const percent = Math.round((item.jumlah / totalStatus) * 100)
                const meta = STATUS_META[item.status] || { tone: 'neutral' }
                return (
                  <div key={item.status}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-slate-600">{item.label}</span>
                      <span className="font-semibold text-slate-800">{item.jumlah}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          meta.tone === 'success'
                            ? 'bg-emerald-500'
                            : meta.tone === 'danger'
                              ? 'bg-red-500'
                              : meta.tone === 'warning'
                                ? 'bg-amber-500'
                                : meta.tone === 'brand'
                                  ? 'bg-brand-500'
                                  : 'bg-sky-500',
                        )}
                        style={{ width: `${Math.max(percent, item.jumlah > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </CardBody>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader
            title="Pendaftaran Terbaru"
            description="Enam pendaftaran terakhir yang masuk ke sistem."
            icon={FileText}
            action={
              <Link
                to="/admin/pendaftaran"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
              >
                Lihat semua <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {recent.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Belum ada pendaftaran"
              description="Pendaftaran mahasiswa akan tampil di sini."
            />
          ) : (
            <TableWrapper>
              <Table>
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
                        <p className="font-semibold text-slate-800">
                          {item.mahasiswa?.nama || '-'}
                        </p>
                        <p className="text-xs text-slate-500">{item.mahasiswa?.nim || '-'}</p>
                      </TD>
                      <TD>
                        <p className="max-w-[14rem] truncate text-sm text-slate-700">
                          {item.lowongan?.judul || '-'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.lowongan?.kode_lowongan || '-'}
                        </p>
                      </TD>
                      <TD className="whitespace-nowrap text-xs">
                        {formatDate(item.tanggal_daftar, { short: true })}
                      </TD>
                      <TD>
                        <StatusBadge status={item.status} />
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrapper>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Lowongan Terbaru"
            icon={Briefcase}
            action={
              <Link to="/admin/lowongan" className="text-xs font-semibold text-brand-600 hover:underline">
                Kelola
              </Link>
            }
          />
          <CardBody>
            {lowongan.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada lowongan dibuat.</p>
            ) : (
              <div className="space-y-4">
                {lowongan.map((item) => (
                  <Link
                    key={item.id}
                    to={`/admin/lowongan/${item.id}`}
                    className="block rounded-xl border border-slate-100 p-3 transition hover:border-brand-200 hover:bg-brand-50/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
                        {item.judul}
                      </p>
                      <LowonganStatusBadge status={item.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.kode_lowongan} • {item.jumlah_pendaftar ?? 0} pendaftar • kuota{' '}
                      {item.kuota}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                      <CalendarDays className="h-3 w-3" />
                      {formatDate(item.periode_mulai, { short: true })} —{' '}
                      {formatDate(item.periode_selesai, { short: true })}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            to: '/admin/seleksi',
            icon: CalendarDays,
            title: 'Atur jadwal seleksi',
            text: 'Tentukan jadwal wawancara bagi pendaftar yang lolos administrasi.',
          },
          {
            to: '/admin/pengumuman',
            icon: Megaphone,
            title: 'Publikasikan hasil',
            text: 'Buat dan publikasikan pengumuman hasil seleksi secara resmi.',
          },
          {
            to: '/admin/laporan',
            icon: ClipboardCheck,
            title: 'Unduh laporan',
            text: 'Lihat rekap dan ekspor data rekrutmen per lowongan.',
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

      <p className="mt-6 text-xs text-slate-400">
        Data ditampilkan secara langsung dari database. Gunakan menu{' '}
        <Link to="/admin/users" className={buttonClasses({ variant: 'ghost', size: 'xs' })}>
          Akun Pengguna
        </Link>{' '}
        untuk mengelola status akun.
      </p>
    </div>
  )
}
