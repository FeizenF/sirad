import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, FileText, Search } from 'lucide-react'
import useApi from '../../hooks/useApi'
import { adminService } from '../../services/adminService'
import PageHeader from '../../components/ui/PageHeader'
import FilterBar from '../../components/ui/FilterBar'
import { Input, Select } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Button, { buttonClasses } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import Badge from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { TableSkeleton } from '../../components/ui/Loading'
import { formatDate, formatScore, STATUS_META } from '../../utils/format'

const STATUS_FILTERS = Object.entries(STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}))

export default function PendaftaranPage() {
  const [searchParams] = useSearchParams()
  const initialLowongan = searchParams.get('lowongan_id') || ''
  const [draft, setDraft] = useState({
    search: '',
    status: '',
    lowongan_id: initialLowongan,
  })
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    lowongan_id: initialLowongan,
  })
  const [page, setPage] = useState(1)

  const { data, loading, error, reload } = useApi(
    () =>
      adminService.pendaftaran({
        page,
        per_page: 10,
        search: filters.search || undefined,
        status: filters.status || undefined,
        lowongan_id: filters.lowongan_id || undefined,
      }),
    [page, filters.search, filters.status, filters.lowongan_id],
  )

  const { data: lowonganData } = useApi(
    () => adminService.lowongan({ page: 1, per_page: 100 }),
    [],
  )
  const lowonganOptions = lowonganData?.items || []

  const applyFilter = (event) => {
    event.preventDefault()
    setPage(1)
    setFilters({ ...draft })
  }

  const resetFilter = () => {
    const empty = { search: '', status: '', lowongan_id: '' }
    setDraft(empty)
    setFilters(empty)
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title="Pendaftaran Mahasiswa"
        description="Verifikasi berkas, pantau status, dan kelola hasil seleksi setiap pendaftar."
        breadcrumb={[{ label: 'Dashboard', to: '/admin' }, { label: 'Pendaftaran' }]}
        actions={
          <Link to="/admin/seleksi" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            <ClipboardCheck className="h-4 w-4" />
            Jadwal Seleksi
          </Link>
        }
      />

      <FilterBar columns={4} onSubmit={applyFilter}>
        <Input
          label="Cari pendaftar"
          placeholder="Nama, NIM, atau lowongan"
          icon={Search}
          value={draft.search}
          onChange={(event) =>
            setDraft((current) => ({ ...current, search: event.target.value }))
          }
        />
        <Select
          label="Lowongan"
          value={draft.lowongan_id}
          onChange={(event) =>
            setDraft((current) => ({ ...current, lowongan_id: event.target.value }))
          }
        >
          <option value="">Semua lowongan</option>
          {lowonganOptions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.kode_lowongan} — {item.judul}
            </option>
          ))}
        </Select>
        <Select
          label="Status"
          value={draft.status}
          onChange={(event) =>
            setDraft((current) => ({ ...current, status: event.target.value }))
          }
        >
          <option value="">Semua status</option>
          {STATUS_FILTERS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </Select>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
          <Button type="submit" icon={Search} className="flex-1 lg:flex-none">
            Terapkan
          </Button>
          <Button type="button" variant="secondary" onClick={resetFilter}>
            Reset
          </Button>
        </div>
      </FilterBar>

      {loading ? (
        <TableSkeleton rows={6} cols={7} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <Card className="overflow-hidden">
            <TableWrapper>
              <Table>
                <THead>
                  <TR>
                    <TH>Mahasiswa</TH>
                    <TH>Lowongan</TH>
                    <TH>Tanggal</TH>
                    <TH>Dokumen</TH>
                    <TH>Nilai</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <div className="min-w-[180px]">
                          <p className="font-semibold text-slate-800">
                            {item.mahasiswa?.nama || '-'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.mahasiswa?.nim || '-'} • {item.mahasiswa?.program_studi || '-'}
                          </p>
                        </div>
                      </TD>
                      <TD>
                        <div className="min-w-[180px]">
                          <p className="max-w-[15rem] truncate text-sm text-slate-700">
                            {item.lowongan?.judul || '-'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.lowongan?.kode_lowongan || '-'}
                          </p>
                        </div>
                      </TD>
                      <TD className="whitespace-nowrap text-xs">
                        {formatDate(item.tanggal_daftar, { short: true })}
                      </TD>
                      <TD>
                        <Badge tone={item.dokumen_lengkap ? 'success' : 'warning'}>
                          {item.jumlah_dokumen ?? 0}/{item.jumlah_persyaratan ?? 0}
                        </Badge>
                      </TD>
                      <TD className="text-center text-sm font-semibold">
                        {formatScore(item.rata_rata_nilai)}
                      </TD>
                      <TD>
                        <StatusBadge status={item.status} />
                      </TD>
                      <TD className="text-right">
                        <Link
                          to={`/admin/pendaftaran/${item.id}`}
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
            title="Pendaftaran tidak ditemukan"
            description={
              filters.search || filters.status || filters.lowongan_id
                ? 'Tidak ada pendaftaran yang cocok dengan filter. Coba ubah kriteria pencarian.'
                : 'Belum ada mahasiswa yang mendaftar pada lowongan mana pun.'
            }
          />
        </Card>
      )}
    </div>
  )
}
