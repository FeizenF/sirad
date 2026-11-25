import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Search,
  Users,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { dosenService } from '../../services/dosenService'
import PageHeader from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import { LowonganStatusBadge } from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { TableSkeleton } from '../../components/ui/Loading'
import { buttonClasses } from '../../components/ui/Button'
import { formatDate, formatNumber } from '../../utils/format'

export default function TugasPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useApi(
    () => dosenService.lowongan({ page, per_page: 10, search: search || undefined }),
    [page, search],
  )

  const submitSearch = (event) => {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const resetSearch = () => {
    setSearchInput('')
    setSearch('')
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title="Tugas Seleksi"
        description="Seluruh lowongan yang ditugaskan kepada Anda beserta progres penilaian calon asisten dosen."
        breadcrumb={[{ label: 'Dashboard', to: '/dosen' }, { label: 'Tugas Seleksi' }]}
      />

      <form onSubmit={submitSearch} className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Cari judul atau kode lowongan..."
            className="field-input pl-10"
            aria-label="Cari lowongan"
          />
        </div>
        <button type="submit" className={buttonClasses({ variant: 'navy', size: 'md' })}>
          Cari
        </button>
        {search && (
          <button
            type="button"
            onClick={resetSearch}
            className={buttonClasses({ variant: 'secondary', size: 'md' })}
          >
            Reset
          </button>
        )}
      </form>

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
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
                    <TH>Periode</TH>
                    <TH>Pendaftar</TH>
                    <TH>Calon Dinilai</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => {
                    const calon = item.jumlah_calon || 0
                    const sudah = item.sudah_dinilai || 0
                    const percent = calon > 0 ? Math.round((sudah / calon) * 100) : 0
                    return (
                      <TR key={item.id}>
                        <TD>
                          <div className="min-w-[220px]">
                            <p className="font-semibold text-slate-800">{item.judul}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {item.kode_lowongan} • {item.program_studi} • kuota {item.kuota}
                            </p>
                          </div>
                        </TD>
                        <TD>
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-600">
                            <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                            {formatDate(item.periode_mulai, { short: true })} —{' '}
                            {formatDate(item.periode_selesai, { short: true })}
                          </span>
                        </TD>
                        <TD>
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                            <Users className="h-3.5 w-3.5 text-slate-400" />
                            {formatNumber(item.jumlah_pendaftar)}
                          </span>
                        </TD>
                        <TD>
                          <div className="min-w-[130px]">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-700">
                                {sudah}/{calon}
                              </span>
                              {item.belum_dinilai > 0 ? (
                                <span className="inline-flex items-center gap-1 text-amber-600">
                                  <Clock3 className="h-3 w-3" />
                                  {item.belum_dinilai} tersisa
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-emerald-600">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Lengkap
                                </span>
                              )}
                            </div>
                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-brand-500"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        </TD>
                        <TD>
                          <LowonganStatusBadge status={item.status} />
                        </TD>
                        <TD className="text-right">
                          <Link
                            to={`/dosen/lowongan/${item.id}`}
                            className={buttonClasses({ size: 'xs', variant: 'secondary' })}
                          >
                            Lihat Calon
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </TD>
                      </TR>
                    )
                  })}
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
            icon={Briefcase}
            title={search ? 'Lowongan tidak ditemukan' : 'Belum ada penugasan'}
            description={
              search
                ? 'Tidak ada lowongan yang cocok dengan kata kunci pencarian Anda.'
                : 'Admin belum menugaskan Anda pada lowongan seleksi mana pun.'
            }
            action={
              search ? (
                <button
                  type="button"
                  onClick={resetSearch}
                  className={buttonClasses({ size: 'sm', variant: 'secondary' })}
                >
                  Reset Pencarian
                </button>
              ) : null
            }
          />
        </Card>
      )}
    </div>
  )
}
