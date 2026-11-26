import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Filter, Search, X } from 'lucide-react'
import useApi from '../../hooks/useApi'
import { mahasiswaService } from '../../services/mahasiswaService'
import { publicService } from '../../services/publicService'
import PageHeader from '../../components/ui/PageHeader'
import FilterBar from '../../components/ui/FilterBar'
import Button, { buttonClasses } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { Skeleton } from '../../components/ui/Loading'
import { StatusBadge } from '../../components/ui/Badge'
import LowonganCard from '../../components/LowonganCard'

export default function MahasiswaLowonganPage() {
  const [filters, setFilters] = useState({ search: '', program_studi: '' })
  const [applied, setApplied] = useState({ search: '', program_studi: '' })
  const [page, setPage] = useState(1)
  const { data: prodiData } = useApi(() => publicService.programStudi(), [])
  const { data, loading, error, reload } = useApi(
    () =>
      mahasiswaService.lowongan({
        page,
        per_page: 9,
        search: applied.search || undefined,
        program_studi: applied.program_studi || undefined,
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
    const empty = { search: '', program_studi: '' }
    setFilters(empty)
    setApplied(empty)
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title="Lowongan Tersedia"
        description="Pilih lowongan yang sesuai dengan program studi dan minat Anda. Baca persyaratan dengan teliti sebelum mendaftar."
        breadcrumb={[{ label: 'Beranda', to: '/mahasiswa' }, { label: 'Lowongan' }]}
      />

      <FilterBar columns={3} onSubmit={submit}>
        <Input
          aria-label="Cari lowongan"
          icon={Search}
          placeholder="Cari judul atau kode lowongan..."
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
        <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
          <Button type="submit" icon={Filter} className="flex-1 lg:flex-none">
            Filter
          </Button>
          {(applied.search || applied.program_studi) && (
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
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((lowongan) => (
              <LowonganCard
                key={lowongan.id}
                lowongan={lowongan}
                to={`/mahasiswa/lowongan/${lowongan.id}`}
                footer={
                  <div className="flex items-center justify-between gap-2 rounded-md bg-slate-50 p-2.5">
                    <div className="min-w-0">
                      {lowongan.sudah_mendaftar ? (
                        <>
                          <p className="text-2xs font-medium uppercase tracking-wide text-slate-500">
                            Status Anda
                          </p>
                          <div className="mt-1">
                            <StatusBadge status={lowongan.status_pendaftaran} />
                          </div>
                        </>
                      ) : (
                        <p className="text-xs text-slate-500">
                          {lowongan.jumlah_persyaratan} persyaratan
                        </p>
                      )}
                    </div>
                    {lowongan.sudah_mendaftar ? (
                      <Link
                        to={`/mahasiswa/pendaftaran/${lowongan.pendaftaran_id}`}
                        className={buttonClasses({ size: 'xs', variant: 'secondary' })}
                      >
                        Detail
                      </Link>
                    ) : (
                      <Link
                        to={`/mahasiswa/lowongan/${lowongan.id}`}
                        className={buttonClasses({ size: 'xs' })}
                      >
                        Lihat Detail
                      </Link>
                    )}
                  </div>
                }
              />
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
            title="Belum ada lowongan tersedia"
            description={
              applied.search || applied.program_studi
                ? 'Tidak ada lowongan yang cocok dengan penyaringan Anda. Coba hapus penyaringan.'
                : 'Saat ini belum ada lowongan dengan periode pendaftaran aktif.'
            }
            action={
              (applied.search || applied.program_studi) && (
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
