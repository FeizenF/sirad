import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, FileText } from 'lucide-react'
import useApi from '../../hooks/useApi'
import { mahasiswaService } from '../../services/mahasiswaService'
import PageHeader from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import { StatusBadge } from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { TableSkeleton } from '../../components/ui/Loading'
import { buttonClasses } from '../../components/ui/Button'
import { cn, formatDate, STATUS_META } from '../../utils/format'

const FILTERS = [
  { value: '', label: 'Semua' },
  { value: 'menunggu_verifikasi', label: 'Menunggu Verifikasi' },
  { value: 'berkas_tidak_lengkap', label: 'Berkas Tidak Lengkap' },
  { value: 'lolos_administrasi', label: 'Lolos Administrasi' },
  { value: 'dalam_proses_seleksi', label: 'Dalam Proses' },
  { value: 'lulus', label: 'Lulus' },
  { value: 'tidak_lulus', label: 'Tidak Lulus' },
]

export default function PendaftaranListPage() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useApi(
    () =>
      mahasiswaService.pendaftaran({
        page,
        per_page: 10,
        status: status || undefined,
      }),
    [page, status],
  )

  return (
    <div>
      <PageHeader
        title="Pendaftaran Saya"
        description="Pantau seluruh pendaftaran lowongan beserta status seleksinya."
        breadcrumb={[{ label: 'Dashboard', to: '/mahasiswa' }, { label: 'Pendaftaran Saya' }]}
        actions={
          <Link to="/mahasiswa/lowongan" className={buttonClasses({ size: 'sm' })}>
            <FileText className="h-4 w-4" />
            Daftar Lowongan Baru
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => {
              setStatus(filter.value)
              setPage(1)
            }}
            className={cn(
              'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
              status === filter.value
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <Card className="overflow-hidden">
            <TableWrapper>
              <Table>
                <THead>
                  <TR>
                    <TH>Lowongan</TH>
                    <TH>Tanggal Daftar</TH>
                    <TH>Kelengkapan</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <div className="min-w-[220px]">
                          <p className="font-semibold text-slate-800">{item.lowongan?.judul}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {item.lowongan?.kode_lowongan} • {item.lowongan?.program_studi}
                          </p>
                        </div>
                      </TD>
                      <TD>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs">
                          <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                          {formatDate(item.tanggal_daftar, { short: true })}
                        </span>
                      </TD>
                      <TD>
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
                            item.dokumen_lengkap
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700',
                          )}
                        >
                          {item.dokumen_lengkap ? 'Lengkap' : 'Belum lengkap'}
                        </span>
                      </TD>
                      <TD>
                        <StatusBadge status={item.status} />
                      </TD>
                      <TD className="text-right">
                        <Link
                          to={`/mahasiswa/pendaftaran/${item.id}`}
                          className={buttonClasses({ size: 'xs', variant: 'secondary' })}
                        >
                          Detail
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrapper>
          </Card>
          <Pagination
            page={data.pagination.page}
            pages={data.pagination.pages}
            total={data.pagination.total}
            perPage={data.pagination.per_page}
            onChange={setPage}
          />
        </>
      ) : (
        <Card>
          <EmptyState
            icon={FileText}
            title={status ? 'Tidak ada pendaftaran dengan status ini' : 'Belum ada pendaftaran'}
            description={
              status
                ? 'Coba pilih filter status lain untuk melihat pendaftaran Anda.'
                : 'Anda belum mendaftar pada lowongan mana pun. Mulai dengan melihat lowongan yang tersedia.'
            }
            action={
              <Link to="/mahasiswa/lowongan" className={buttonClasses({ size: 'sm' })}>
                Lihat Lowongan
              </Link>
            }
          />
        </Card>
      )}
    </div>
  )
}
