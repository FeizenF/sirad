import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Search,
  Users,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { dosenService } from '../../services/dosenService'
import PageHeader from '../../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Badge, { LowonganStatusBadge, StatusBadge } from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { buttonClasses } from '../../components/ui/Button'
import { formatDate, formatNumber, formatScore } from '../../utils/format'

export default function DosenLowonganDetailPage() {
  const { id } = useParams()
  const [query, setQuery] = useState('')
  const { data, loading, error, reload } = useApi(
    () => dosenService.detailLowongan(id),
    [id],
  )

  const calon = data?.calon || []
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return calon
    return calon.filter((item) => {
      const nama = item.mahasiswa?.nama?.toLowerCase() || ''
      const nim = item.mahasiswa?.nim?.toLowerCase() || ''
      return nama.includes(q) || nim.includes(q)
    })
  }, [calon, query])

  if (loading) return <PageLoader label="Memuat detail lowongan..." />
  if (error) {
    return (
      <div>
        <PageHeader
          title="Detail Lowongan"
          breadcrumb={[
            { label: 'Beranda', to: '/dosen' },
            { label: 'Tugas Seleksi', to: '/dosen/tugas' },
            { label: 'Detail' },
          ]}
        />
        <ErrorState message={error.message} onRetry={reload} />
      </div>
    )
  }

  const lowongan = data || {}
  const persyaratan = lowongan.persyaratan || []
  const totalCalon = calon.length
  const sudah = lowongan.sudah_dinilai || 0
  const belum = lowongan.belum_dinilai || 0
  const percent = totalCalon > 0 ? Math.round((sudah / totalCalon) * 100) : 0

  return (
    <div>
      <PageHeader
        title={lowongan.judul || 'Detail Lowongan'}
        description={`${lowongan.kode_lowongan || '-'} • ${lowongan.program_studi || '-'}`}
        breadcrumb={[
          { label: 'Beranda', to: '/dosen' },
          { label: 'Tugas Seleksi', to: '/dosen/tugas' },
          { label: 'Detail' },
        ]}
        actions={
          <Link
            to="/dosen/tugas"
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader
              title="Informasi Lowongan"
              description="Rincian lowongan seleksi yang ditugaskan kepada Anda."
              icon={GraduationCap}
              action={<LowonganStatusBadge status={lowongan.status} />}
            />
            <CardBody>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoItem label="Kode Lowongan" value={lowongan.kode_lowongan} />
                <InfoItem label="Program Studi" value={lowongan.program_studi} />
                <InfoItem label="Kuota" value={`${lowongan.kuota || 0} orang`} />
                <InfoItem
                  label="Jumlah Pendaftar"
                  value={`${formatNumber(lowongan.jumlah_pendaftar)} mahasiswa`}
                />
                <InfoItem
                  label="Periode Pendaftaran"
                  value={`${formatDate(lowongan.periode_mulai, { short: true })} sampai ${formatDate(
                    lowongan.periode_selesai,
                    { short: true },
                  )}`}
                />
                <InfoItem label="Calon Dinilai" value={`${sudah} dari ${totalCalon}`} />
              </div>
              {lowongan.deskripsi && (
                <div className="mt-5 rounded-md bg-slate-50 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Deskripsi
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {lowongan.deskripsi}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Calon Asisten Dosen"
              description="Pendaftar yang telah lolos verifikasi administrasi dan siap dinilai."
              icon={Users}
              action={
                <Badge tone={belum > 0 ? 'warning' : 'success'} dot>
                  {belum > 0 ? `${belum} belum dinilai` : 'Semua dinilai'}
                </Badge>
              }
            />
            {totalCalon === 0 ? (
              <EmptyState
                icon={Users}
                title="Belum ada calon asisten"
                description="Calon akan tampil setelah admin menyatakan pendaftar lolos verifikasi administrasi."
              />
            ) : (
              <>
                <div className="border-b border-slate-200 px-5 py-3">
                  <div className="relative max-w-xs">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Cari nama atau NIM..."
                      className="field-input pl-10"
                      aria-label="Cari calon asisten"
                    />
                  </div>
                </div>
                <TableWrapper>
                  <Table minWidth="48rem">
                    <THead>
                      <TR>
                        <TH>Mahasiswa</TH>
                        <TH>Status</TH>
                        <TH>Rata-rata</TH>
                        <TH>Penilaian Saya</TH>
                        <TH className="text-right">Aksi</TH>
                      </TR>
                    </THead>
                    <TBody>
                      {filtered.map((item) => (
                        <TR key={item.id}>
                          <TD>
                            <p className="font-semibold text-slate-800">
                              {item.mahasiswa?.nama || '-'}
                            </p>
                            <p className="text-xs text-slate-500">
                              {item.mahasiswa?.nim || '-'} • {item.mahasiswa?.program_studi || '-'}
                            </p>
                          </TD>
                          <TD>
                            <StatusBadge status={item.status} />
                          </TD>
                          <TD>
                            <span className="text-sm font-semibold text-slate-700">
                              {item.rata_rata_nilai != null
                                ? formatScore(item.rata_rata_nilai)
                                : '-'}
                            </span>
                          </TD>
                          <TD>
                            {item.sudah_dinilai ? (
                              <Badge tone="success" dot>
                                Sudah dinilai
                              </Badge>
                            ) : (
                              <Badge tone="warning" dot>
                                Belum dinilai
                              </Badge>
                            )}
                          </TD>
                          <TD className="text-right">
                            <Link
                              to={`/dosen/pendaftaran/${item.id}`}
                              className={buttonClasses({
                                size: 'xs',
                                variant: item.sudah_dinilai ? 'secondary' : 'primary',
                              })}
                            >
                              {item.sudah_dinilai ? 'Ubah Nilai' : 'Nilai'}
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </TD>
                        </TR>
                      ))}
                      {filtered.length === 0 && (
                        <TR>
                          <TD colSpan={5} className="py-8 text-center text-sm text-slate-500">
                            Tidak ada calon yang cocok dengan pencarian "{query}".
                          </TD>
                        </TR>
                      )}
                    </TBody>
                  </Table>
                </TableWrapper>
              </>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Progres Penilaian" icon={ClipboardCheck} />
            <CardBody>
              <div className="flex items-end justify-between">
                <p className="text-3xl font-semibold tracking-tight text-slate-900">
                  {percent}%
                </p>
                <p className="text-xs text-slate-500">
                  {sudah} dari {totalCalon} calon
                </p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-500">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Sudah dinilai
                  </span>
                  <span className="font-semibold text-slate-800">{sudah}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-500">
                    <Clock3 className="h-4 w-4 text-amber-500" />
                    Belum dinilai
                  </span>
                  <span className="font-semibold text-slate-800">{belum}</span>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Dosen Penilai"
              description="Tim dosen yang ditugaskan pada lowongan ini."
              icon={GraduationCap}
            />
            <CardBody>
              {(lowongan.dosen || []).length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada dosen penilai lain.</p>
              ) : (
                <div className="space-y-3">
                  {lowongan.dosen.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-md border border-slate-200 px-3 py-2.5"
                    >
                      <p className="text-sm font-semibold text-slate-800">{item.nama}</p>
                      <p className="text-xs text-slate-500">
                        {item.nidn} • {item.program_studi}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Persyaratan Berkas"
              description="Dokumen yang wajib dilampirkan pendaftar."
              icon={FileText}
            />
            <CardBody>
              {persyaratan.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Lowongan ini tidak menetapkan persyaratan dokumen.
                </p>
              ) : (
                <ol className="space-y-2.5">
                  {persyaratan.map((item) => (
                    <li key={item.id} className="flex items-start gap-2 text-sm text-slate-600">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-2xs font-semibold text-slate-500">
                        {item.wajib ? 'W' : 'O'}
                      </span>
                      <span>
                        <span className="font-medium text-slate-700">{item.nama}</span>
                        <span className="ml-1 text-xs text-slate-500">
                          ({item.wajib ? 'wajib' : 'opsional'})
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </CardBody>
          </Card>

          <div className="flex items-start gap-2 rounded-md bg-slate-100/80 px-4 py-3 text-xs leading-relaxed text-slate-500">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" />
            Penilaian dapat dilakukan selama pendaftar berstatus Lolos Administrasi,
            Dalam Proses Seleksi, atau setelah hasil ditetapkan.
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value || '-'}</p>
    </div>
  )
}
