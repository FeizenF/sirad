import { Link } from 'react-router-dom'
import { Award, CalendarDays, CheckCircle2, Megaphone, XCircle } from 'lucide-react'
import useApi from '../../hooks/useApi'
import { dosenService } from '../../services/dosenService'
import PageHeader from '../../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Badge, { StatusBadge } from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { buttonClasses } from '../../components/ui/Button'
import { formatDateTime, formatScore } from '../../utils/format'

export default function HasilPage() {
  const { data, loading, error, reload } = useApi(() => dosenService.hasil(), [])

  if (loading) return <PageLoader label="Memuat hasil seleksi..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const daftar = data || []

  return (
    <div>
      <PageHeader
        title="Hasil Seleksi"
        description="Hasil resmi seleksi asisten dosen yang telah dipublikasikan oleh admin."
        breadcrumb={[{ label: 'Dashboard', to: '/dosen' }, { label: 'Hasil Seleksi' }]}
      />

      {daftar.length === 0 ? (
        <Card>
          <EmptyState
            icon={Megaphone}
            title="Hasil belum dipublikasikan"
            description="Hasil seleksi akan tampil di sini setelah admin mempublikasikan pengumuman resmi untuk lowongan yang Anda nilai."
            action={
              <Link to="/dosen/tugas" className={buttonClasses({ size: 'sm' })}>
                Lihat Tugas Seleksi
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {daftar.map((item) => {
            const pengumuman = item.pengumuman || {}
            const hasil = item.hasil || []
            return (
              <Card key={pengumuman.id} className="overflow-hidden">
                <CardHeader
                  title={pengumuman.judul || 'Pengumuman Hasil Seleksi'}
                  description={pengumuman.lowongan_judul || undefined}
                  icon={Megaphone}
                  action={
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-500">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatDateTime(pengumuman.published_at)}
                    </span>
                  }
                />
                <CardBody className="border-b border-slate-200">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {pengumuman.isi}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge tone="success" dot>
                      {item.jumlah_lulus} lulus
                    </Badge>
                    <Badge tone="danger" dot>
                      {item.jumlah_tidak_lulus} tidak lulus
                    </Badge>
                    <Badge tone="neutral">{hasil.length} peserta</Badge>
                  </div>
                </CardBody>

                {hasil.length === 0 ? (
                  <EmptyState
                    icon={Award}
                    title="Belum ada peserta berstatus final"
                    description="Admin belum menetapkan status akhir pada pendaftar lowongan ini."
                  />
                ) : (
                  <TableWrapper>
                    <Table minWidth="48rem">
                      <THead>
                        <TR>
                          <TH>Mahasiswa</TH>
                          <TH>Program Studi</TH>
                          <TH>Rata-rata Nilai</TH>
                          <TH>Status Akhir</TH>
                          <TH className="text-right">Aksi</TH>
                        </TR>
                      </THead>
                      <TBody>
                        {hasil.map((peserta) => (
                          <TR key={peserta.id}>
                            <TD>
                              <p className="font-semibold text-slate-800">
                                {peserta.mahasiswa?.nama || '-'}
                              </p>
                              <p className="text-xs text-slate-500">
                                {peserta.mahasiswa?.nim || '-'}
                              </p>
                            </TD>
                            <TD className="text-sm">
                              {peserta.mahasiswa?.program_studi || '-'}
                            </TD>
                            <TD>
                              <span className="font-semibold text-slate-800">
                                {peserta.rata_rata_nilai != null
                                  ? formatScore(peserta.rata_rata_nilai)
                                  : '—'}
                              </span>
                            </TD>
                            <TD>
                              <StatusBadge status={peserta.status} />
                            </TD>
                            <TD className="text-right">
                              <Link
                                to={`/dosen/pendaftaran/${peserta.id}`}
                                className={buttonClasses({ size: 'xs', variant: 'secondary' })}
                              >
                                Detail
                              </Link>
                            </TD>
                          </TR>
                        ))}
                      </TBody>
                    </Table>
                  </TableWrapper>
                )}

                <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/60 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    Hasil bersifat final dan telah diumumkan secara resmi kepada mahasiswa.
                  </p>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-emerald-600">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {item.jumlah_lulus} lulus
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-red-600">
                      <XCircle className="h-3.5 w-3.5" />
                      {item.jumlah_tidak_lulus} tidak lulus
                    </span>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
