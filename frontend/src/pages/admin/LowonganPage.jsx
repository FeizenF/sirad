import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useToast } from '../../context/ToastContext'
import { adminService } from '../../services/adminService'
import PageHeader from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Button, { buttonClasses } from '../../components/ui/Button'
import { LowonganStatusBadge } from '../../components/ui/Badge'
import Badge from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { TableSkeleton } from '../../components/ui/Loading'
import LowonganFormModal from '../../components/admin/LowonganFormModal'
import { extractFieldErrors, formatDate } from '../../utils/format'

const STATUS_FILTERS = [
  { value: '', label: 'Semua Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'aktif', label: 'Aktif' },
  { value: 'ditutup', label: 'Ditutup' },
]

export default function LowonganPage() {
  const toast = useToast()
  const [draft, setDraft] = useState({ search: '', status: '' })
  const [filters, setFilters] = useState({ search: '', status: '' })
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useApi(
    () =>
      adminService.lowongan({
        page,
        per_page: 10,
        search: filters.search || undefined,
        status: filters.status || undefined,
      }),
    [page, filters.search, filters.status],
  )

  const applyFilter = (event) => {
    event.preventDefault()
    setPage(1)
    setFilters({ ...draft })
  }

  const resetFilter = () => {
    const empty = { search: '', status: '' }
    setDraft(empty)
    setFilters(empty)
    setPage(1)
  }

  const handleDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await adminService.deleteLowongan(pendingDelete.id)
      toast.success('Lowongan berhasil dihapus.')
      setPendingDelete(null)
      if (data?.items?.length === 1 && page > 1) setPage(page - 1)
      else reload()
    } catch (err) {
      toast.error(extractFieldErrors(err).message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Manajemen Lowongan"
        description="Publikasikan lowongan asisten dosen, kelola persyaratan, dan tugaskan dosen penilai."
        breadcrumb={[{ label: 'Dashboard', to: '/admin' }, { label: 'Lowongan' }]}
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            Buat Lowongan
          </Button>
        }
      />

      <Card className="mb-5 p-4">
        <form onSubmit={applyFilter} className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
          <div>
            <label htmlFor="search-lowongan" className="field-label">
              Cari lowongan
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="search-lowongan"
                className="field-input pl-10"
                placeholder="Judul, kode, atau program studi"
                value={draft.search}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, search: event.target.value }))
                }
              />
            </div>
          </div>
          <div>
            <label htmlFor="status-lowongan" className="field-label">
              Status
            </label>
            <select
              id="status-lowongan"
              className="field-input"
              value={draft.status}
              onChange={(event) =>
                setDraft((current) => ({ ...current, status: event.target.value }))
              }
            >
              {STATUS_FILTERS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <Button type="submit" icon={Search}>
              Terapkan
            </Button>
            <Button type="button" variant="secondary" onClick={resetFilter}>
              Reset
            </Button>
          </div>
        </form>
      </Card>

      {loading ? (
        <TableSkeleton rows={5} cols={7} />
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
                    <TH>Program Studi</TH>
                    <TH>Periode</TH>
                    <TH>Kuota</TH>
                    <TH>Pendaftar</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <div className="min-w-[220px]">
                          <Link
                            to={`/admin/lowongan/${item.id}`}
                            className="font-semibold text-slate-800 transition hover:text-brand-600"
                          >
                            {item.judul}
                          </Link>
                          <p className="mt-0.5 text-xs text-slate-500">{item.kode_lowongan}</p>
                        </div>
                      </TD>
                      <TD className="text-sm">{item.program_studi}</TD>
                      <TD>
                        <p className="flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-600">
                          <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                          {formatDate(item.periode_mulai, { short: true })} —{' '}
                          {formatDate(item.periode_selesai, { short: true })}
                        </p>
                      </TD>
                      <TD className="text-center text-sm font-semibold">
                        {item.kuota}
                        <span className="block text-[11px] font-normal text-slate-400">
                          sisa {item.sisa_kuota ?? '-'}
                        </span>
                      </TD>
                      <TD className="text-center">
                        <Badge tone="brand">{item.jumlah_pendaftar ?? 0}</Badge>
                      </TD>
                      <TD>
                        <LowonganStatusBadge status={item.status} />
                      </TD>
                      <TD>
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/lowongan/${item.id}`}
                            className={buttonClasses({ size: 'xs', variant: 'secondary' })}
                          >
                            Detail
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Ubah lowongan"
                            onClick={() => {
                              setEditing(item)
                              setModalOpen(true)
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="text-red-600 hover:bg-red-50"
                            aria-label="Hapus lowongan"
                            onClick={() => setPendingDelete(item)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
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
            icon={Briefcase}
            title="Lowongan tidak ditemukan"
            description={
              filters.search || filters.status
                ? 'Tidak ada lowongan yang cocok dengan filter. Ubah filter untuk melihat data lain.'
                : 'Belum ada lowongan. Buat lowongan pertama untuk membuka pendaftaran.'
            }
            action={
              <Button icon={Plus} onClick={() => { setEditing(null); setModalOpen(true) }}>
                Buat Lowongan
              </Button>
            }
          />
        </Card>
      )}

      <LowonganFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        lowongan={editing}
        onSaved={reload}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        title="Hapus lowongan"
        description={`Lowongan "${pendingDelete?.judul || ''}" akan dihapus permanen. Lowongan yang sudah memiliki pendaftar tidak dapat dihapus; tutup lowongan sebagai gantinya.`}
        confirmLabel="Hapus lowongan"
        loading={deleting}
      />
    </div>
  )
}
