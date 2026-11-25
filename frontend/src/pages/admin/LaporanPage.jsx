import { useState } from 'react'
import {
  Award,
  ClipboardCheck,
  Download,
  FileText,
  Printer,
  TrendingUp,
  Users,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { adminService } from '../../services/adminService'
import PageHeader from '../../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import StatCard from '../../components/ui/StatCard'
import { StatusBadge } from '../../components/ui/Badge'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import { downloadCsv, formatDate, formatNumber, formatScore } from '../../utils/format'

export default function LaporanPage() {
  const [lowonganId, setLowonganId] = useState('')
  const { data, loading, error, reload } = useApi(
    () => adminService.laporan({ lowongan_id: lowonganId || undefined }),
    [lowonganId],
  )
  const { data: lowonganData } = useApi(
    () => adminService.lowongan({ page: 1, per_page: 100 }),
    [],
  )
  const lowonganOptions = lowonganData?.items || []

  if (loading) return <PageLoader label="Menyusun laporan rekrutmen..." />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const ringkasan = data?.ringkasan || {}
  const perLowongan = data?.per_lowongan || []
  const lulus = data?.pelamar_lulus || []

  const exportRingkasan = () => {
    downloadCsv(
      `laporan-rekrutmen-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Kode', 'Lowongan', 'Program Studi', 'Kuota', 'Pendaftar', 'Lulus', 'Tidak Lulus', 'Rata-rata Nilai'],
      perLowongan.map((item) => [
        item.kode_lowongan,
        item.judul,
        item.program_studi,
        item.kuota,
        item.jumlah_pendaftar,
        item.jumlah_lulus,
        item.jumlah_tidak_lulus,
        item.rata_rata_nilai ?? '',
      ]),
    )
  }

  const exportLulus = () => {
    downloadCsv(
      `pelamar-lulus-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Nama', 'NIM', 'Program Studi', 'Lowongan', 'Kode Lowongan', 'Nilai Akhir', 'Status'],
      lulus.map((item) => [
        item.mahasiswa?.nama || '',
        item.mahasiswa?.nim || '',
        item.mahasiswa?.program_studi || '',
        item.lowongan?.judul || '',
        item.lowongan?.kode_lowongan || '',
        item.nilai ?? '',
        item.status_label || item.status,
      ]),
    )
  }

  return (
    <div>
      <PageHeader
        title="Laporan Rekrutmen"
        description="Rekap pelaksanaan rekrutmen asisten dosen per lowongan."
        breadcrumb={[{ label: 'Dashboard', to: '/admin' }, { label: 'Laporan' }]}
        actions={
          <>
            <Button variant="secondary" icon={Printer} onClick={() => window.print()}>
              Cetak
            </Button>
            <Button variant="secondary" icon={Download} onClick={exportRingkasan} disabled={!perLowongan.length}>
              Ekspor Rekap
            </Button>
            <Button icon={Download} onClick={exportLulus} disabled={!lulus.length}>
              Ekspor Pelamar Lulus
            </Button>
          </>
        }
      />

      <div className="print-area">
        <div className="mb-5 flex flex-col gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between no-print">
          <label htmlFor="filter-laporan" className="text-sm font-medium text-slate-700">
            Filter lowongan
          </label>
          <select
            id="filter-laporan"
            className="field-input sm:max-w-md"
            value={lowonganId}
            onChange={(event) => setLowonganId(event.target.value)}
          >
            <option value="">Semua Lowongan</option>
            {lowonganOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.kode_lowongan} — {item.judul}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-5 hidden print:block">
          <h2 className="text-lg font-semibold text-slate-900">Laporan Rekrutmen Asisten Dosen</h2>
          <p className="mt-1 text-sm text-slate-600">
            Dicetak pada {formatDate(new Date().toISOString(), { withTime: true })}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            icon={FileText}
            label="Total Lowongan"
            value={formatNumber(ringkasan.total_lowongan)}
            tone="brand"
          />
          <StatCard
            icon={Users}
            label="Total Pendaftar"
            value={formatNumber(ringkasan.total_pendaftar)}
            tone="info"
          />
          <StatCard
            icon={Award}
            label="Total Lulus"
            value={formatNumber(ringkasan.total_lulus)}
            tone="success"
          />
          <StatCard
            icon={ClipboardCheck}
            label="Total Penilaian"
            value={formatNumber(ringkasan.total_penilaian)}
            tone="warning"
          />
          <StatCard
            icon={TrendingUp}
            label="Rata-rata Nilai"
            value={ringkasan.rata_rata_nilai != null ? formatScore(ringkasan.rata_rata_nilai) : '-'}
            tone="navy"
          />
        </div>

        <Card className="mt-6 overflow-hidden">
          <CardHeader
            title="Rekap per Lowongan"
            description="Ringkasan pendaftar, hasil seleksi, dan rata-rata nilai setiap lowongan."
            icon={ClipboardCheck}
          />
          {perLowongan.length === 0 ? (
            <EmptyState
              icon={ClipboardCheck}
              title="Belum ada data laporan"
              description="Data laporan akan tersedia setelah ada lowongan dan pendaftaran."
            />
          ) : (
            <TableWrapper>
              <Table minWidth="56rem">
                <THead>
                  <TR>
                    <TH>Lowongan</TH>
                    <TH>Program Studi</TH>
                    <TH>Kuota</TH>
                    <TH>Pendaftar</TH>
                    <TH>Lulus</TH>
                    <TH>Tidak Lulus</TH>
                    <TH>Rata-rata Nilai</TH>
                  </TR>
                </THead>
                <TBody>
                  {perLowongan.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <div>
                          <p className="font-semibold text-slate-800">{item.judul}</p>
                          <p className="text-xs text-slate-500">{item.kode_lowongan}</p>
                        </div>
                      </TD>
                      <TD className="text-sm">{item.program_studi}</TD>
                      <TD className="text-center text-sm">{item.kuota}</TD>
                      <TD className="text-center text-sm font-semibold">{item.jumlah_pendaftar}</TD>
                      <TD className="text-center">
                        <Badge tone="success">{item.jumlah_lulus}</Badge>
                      </TD>
                      <TD className="text-center">
                        <Badge tone="danger">{item.jumlah_tidak_lulus}</Badge>
                      </TD>
                      <TD className="text-center text-sm font-semibold">
                        {formatScore(item.rata_rata_nilai)}
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrapper>
          )}
        </Card>

        <Card className="mt-6 overflow-hidden">
          <CardHeader
            title="Pelamar Lulus"
            description="Daftar mahasiswa yang dinyatakan lulus seleksi."
            icon={Award}
            action={
              lulus.length > 0 && (
                <Button size="xs" variant="secondary" icon={Download} onClick={exportLulus} className="no-print">
                  Ekspor CSV
                </Button>
              )
            }
          />
          {lulus.length === 0 ? (
            <EmptyState
              icon={Award}
              title="Belum ada pelamar lulus"
              description="Pelamar yang dinyatakan lulus akan tampil di sini."
            />
          ) : (
            <TableWrapper>
              <Table minWidth="52rem">
                <THead>
                  <TR>
                    <TH>Mahasiswa</TH>
                    <TH>Program Studi</TH>
                    <TH>Lowongan</TH>
                    <TH>Nilai Akhir</TH>
                    <TH>Status</TH>
                  </TR>
                </THead>
                <TBody>
                  {lulus.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <p className="font-semibold text-slate-800">
                          {item.mahasiswa?.nama || '-'}
                        </p>
                        <p className="text-xs text-slate-500">{item.mahasiswa?.nim || '-'}</p>
                      </TD>
                      <TD className="text-sm">{item.mahasiswa?.program_studi || '-'}</TD>
                      <TD className="text-sm">{item.lowongan?.judul || '-'}</TD>
                      <TD className="text-center text-sm font-semibold">
                        {formatScore(item.nilai)}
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

        <p className="mt-4 text-xs text-slate-500">
          Laporan dihasilkan otomatis dari data pendaftaran, penilaian, dan keputusan akhir
          admin. Gunakan tombol cetak untuk mencetak atau menyimpan sebagai PDF.
        </p>
      </div>
    </div>
  )
}
