import { useState } from 'react'
import { Briefcase, Filter, Search, X } from 'lucide-react'
import useApi from '../hooks/useApi'
import { publicService } from '../services/publicService'
import LowonganCard from '../components/LowonganCard'
import PageHeader from '../components/ui/PageHeader'
import FilterBar from '../components/ui/FilterBar'
import Button from '../components/ui/Button'
import { Input, Select } from '../components/ui/Input'
import Pagination from '../components/ui/Pagination'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import { Skeleton } from '../components/ui/Loading'

const STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'aktif', label: 'Sedang dibuka' },
  { value: 'ditutup', label: 'Ditutup' },
]

export default function LowonganPublikPage() {
  const [filters, setFilters] = useState({ search: '', program_studi: '', status: '' })
  const [applied, setApplied] = useState({ search: '', program_studi: '', status: '' })
  const [page, setPage] = useState(1)
  const { data: prodiData } = useApi(() => publicService.programStudi(), [])
  const { data, loading, error, reload } = useApi(
    () =>
      publicService.lowongan({
        page,
        per_page: 9,
        search: applied.search || undefined,
        program_studi: applied.program_studi || undefined,
        status: applied.status || undefined,
      }),
    [page, applied],
  )

  const prodiOptions = [
    { value: '', label: 'Semua program studi' },
    ...(prodiData || []).map((item) => ({ value: item, label: item })),
  ]

  const submit = (event) => {
    event.preventDefault()
    setPage(1)
    setApplied({ ...filters })
  }

  const reset = () => {
    const empty = { search: '', program_studi: '', status: '' }
    setFilters(empty)
    setApplied(empty)
    setPage(1)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <PageHeader
        eyebrow="Karier Akademik"
        title="Lowongan Asisten Dosen"
        description="Temukan lowongan yang sedang dibuka, baca persyaratan, dan siapkan dokumen pendaftaran Anda."
        breadcrumb={[{ label: 'Beranda', to: '/' }, { label: 'Lowongan' }]}
      />

      <FilterBar columns={4} onSubmit={submit}>
        <Input
          aria-label="Cari lowongan"
          icon={Search}
          placeholder="Cari judul, kode, atau deskripsi..."
          value={filters.search}
          onChange={(event) =>
            setFilters((current) => ({ ...current, search: event.target.value }))
          }
        />
        <Select
          aria-label="Saring program studi"
          value={filters.program_studi}
          onChange={(event) =>
            setFilters((current) => ({ ...current, program_studi: event.target.value }))
          }
          options={prodiOptions}
        />
        <Select
          aria-label="Saring status lowongan"
          value={filters.status}
          onChange={(event) =>
            setFilters((current) => ({ ...current, status: event.target.value }))
          }
          options={STATUS_OPTIONS}
        />
        <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
          <Button type="submit" icon={Filter} className="flex-1 lg:flex-none">
            Filter
          </Button>
          {(applied.search || applied.program_studi || applied.status) && (
            <Button type="button" variant="secondary" size="icon" onClick={reset} aria-label="Hapus penyaringan">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </FilterBar>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="surface space-y-4 p-5">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((item) => (
              <LowonganCard key={item.id} lowongan={item} to={`/lowongan/${item.id}`} />
            ))}
          </div>
          <div className="mt-4">
            <Pagination
              page={data.pagination.page}
              pages={data.pagination.pages}
              total={data.pagination.total}
              perPage={data.pagination.per_page}
              onChange={setPage}
            />
          </div>
        </>
      ) : (
        <div className="surface">
          <EmptyState
            icon={Briefcase}
            title="Lowongan tidak ditemukan"
            description={
              applied.search || applied.program_studi || applied.status
                ? 'Coba ubah kata kunci atau penyaringan pencarian Anda.'
                : 'Belum ada lowongan yang dipublikasikan saat ini.'
            }
            action={
              (applied.search || applied.program_studi || applied.status) && (
                <Button variant="secondary" onClick={reset}>
                  Hapus penyaringan
                </Button>
              )
            }
          />
        </div>
      )}
    </div>
  )
}
