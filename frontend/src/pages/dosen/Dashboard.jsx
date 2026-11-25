import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  ClipboardCheck,
  FileSearch,
  GraduationCap,
  Star,
  UserCheck,
  Users,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { dosenService } from '../../services/dosenService'
import StatCard from '../../components/ui/StatCard'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import { StatusBadge, LowonganStatusBadge } from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { buttonClasses } from '../../components/ui/Button'
import { formatDate, formatNumber, formatScore } from '../../utils/format'

export default function DosenDashboard() {
  const { data, loading, error, reload } = useApi(() => dosenService.dashboard(), [])

  if (loading) return <PageLoader label="Memuat dashboard dosen..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const ringkasan = data?.ringkasan || {}
  const penugasan = data?.penugasan || []
  const pendaftar = data?.pendaftar_terbaru || []

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-navy-800 p-6 text-white shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-brand-200">
            <Star className="h-3.5 w-3.5" />
            Panel Dosen Penilai
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">Tugas Seleksi Anda</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Nilai calon asisten dosen pada lowongan yang ditugaskan kepada Anda. Pastikan
            seluruh calon telah dinilai sebelum hasil seleksi dipublikasikan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/dosen/tugas"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-navy-800 transition hover:bg-slate-100"
          >
            <FileSearch className="h-4 w-4" />
            Lihat Tugas
          </Link>
          <Link
            to="/dosen/penilaian"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <ClipboardCheck className="h-4 w-4" />
            Riwayat Penilaian
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Briefcase}
          label="Lowongan Ditugaskan"
          value={formatNumber(ringkasan.lowongan_ditugaskan)}
          hint="Lowongan yang Anda nilai"
          tone="navy"
        />
        <StatCard
          icon={Users}
          label="Calon Asisten"
          value={formatNumber(ringkasan.calon_asisten)}
          hint="Pendaftar yang lolos administrasi"
          tone="info"
        />
        <StatCard
          icon={UserCheck}
          label="Sudah Dinilai"
          value={formatNumber(ringkasan.sudah_dinilai)}
          hint="Penilaian yang telah Anda simpan"
          tone="success"
        />
        <StatCard
          icon={ClipboardCheck}
          label="Belum Dinilai"
          value={formatNumber(ringkasan.belum_dinilai)}
          hint="Calon yang menunggu penilaian"
          tone={ringkasan.belum_dinilai > 0 ? 'warning' : 'brand'}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader
            title="Calon yang Belum Dinilai"
            description="Enam pendaftar terbaru yang masih menunggu penilaian Anda."
            icon={FileSearch}
            action={
              <Link
                to="/dosen/tugas"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
              >
                Lihat semua <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {pendaftar.length === 0 ? (
            <EmptyState
              icon={UserCheck}
              title="Semua calon sudah dinilai"
              description="Tidak ada calon asisten dosen yang menunggu penilaian Anda saat ini."
            />
          ) : (
            <TableWrapper>
              <Table>
                <THead>
                  <TR>
                    <TH>Mahasiswa</TH>
                    <TH>Lowongan</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {pendaftar.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <p className="min-w-[160px] font-semibold text-slate-800">
                          {item.mahasiswa?.nama || '-'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.mahasiswa?.nim || '-'} • {item.mahasiswa?.program_studi || '-'}
                        </p>
                      </TD>
                      <TD>
                        <p className="max-w-[14rem] truncate text-sm text-slate-700">
                          {item.lowongan?.judul || '-'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.lowongan?.kode_lowongan || '-'}
                        </p>
                      </TD>
                      <TD>
                        <StatusBadge status={item.status} />
                      </TD>
                      <TD className="text-right">
                        <Link
                          to={`/dosen/pendaftaran/${item.id}`}
                          className={buttonClasses({ size: 'xs', variant: 'outline' })}
                        >
                          Nilai
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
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
            title="Rata-rata Penilaian"
            description="Rata-rata nilai yang Anda berikan."
            icon={Star}
          />
          <CardBody>
            <div className="rounded-2xl bg-brand-50 px-5 py-6 text-center">
              <p className="text-4xl font-bold tracking-tight text-brand-700">
                {ringkasan.rata_rata_nilai != null
                  ? formatScore(ringkasan.rata_rata_nilai)
                  : '—'}
              </p>
              <p className="mt-1 text-xs font-medium text-brand-700/70">
                dari skala 0 — 100
              </p>
            </div>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Total penilaian</span>
                <span className="font-semibold text-slate-800">
                  {formatNumber(ringkasan.sudah_dinilai)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Sisa calon</span>
                <span className="font-semibold text-slate-800">
                  {formatNumber(ringkasan.belum_dinilai)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Notifikasi baru</span>
                <span className="font-semibold text-slate-800">
                  {formatNumber(ringkasan.notifikasi_belum_dibaca)}
                </span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Lowongan yang Ditugaskan"
          description="Lowongan seleksi asisten dosen yang menjadi tanggung jawab Anda."
          icon={GraduationCap}
        />
        {penugasan.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="Belum ada penugasan"
            description="Admin belum menugaskan Anda pada lowongan seleksi mana pun."
          />
        ) : (
          <CardBody className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {penugasan.map((item) => {
              const calon = item.jumlah_calon || 0
              return (
                <Link
                  key={item.id}
                  to={`/dosen/lowongan/${item.id}`}
                  className="rounded-2xl border border-slate-200 p-4 transition hover:border-brand-200 hover:bg-brand-50/40 hover:shadow-soft"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
                      {item.judul}
                    </p>
                    <LowonganStatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.kode_lowongan} • {item.program_studi}
                  </p>
                  <p className="mt-3 text-xs text-slate-500">
                    {formatDate(item.periode_mulai, { short: true })} —{' '}
                    {formatDate(item.periode_selesai, { short: true })}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="text-slate-500">
                      {formatNumber(item.jumlah_pendaftar)} pendaftar
                    </span>
                    <span className="font-semibold text-brand-700">
                      {formatNumber(calon)} calon
                    </span>
                  </div>
                </Link>
              )
            })}
          </CardBody>
        )}
      </Card>
    </div>
  )
}
