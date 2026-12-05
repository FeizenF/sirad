import { useState } from 'react'
import { CalendarDays, CheckCircle2, ClipboardList, Search, XCircle } from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useToast } from '../../context/ToastContext'
import { adminService } from '../../services/adminService'
import PageHeader from '../../components/ui/PageHeader'
import FilterBar from '../../components/ui/FilterBar'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { PengajuanStatusBadge } from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { TableSkeleton } from '../../components/ui/Loading'
import { extractFieldErrors, formatDate } from '../../utils/format'

const STATUS_FILTERS = [
  { value: '', label: 'Semua Status' },
  { value: 'diajukan', label: 'Menunggu Tinjauan' },
  { value: 'disetujui', label: 'Disetujui' },
  { value: 'ditolak', label: 'Ditolak' },
]

export default function PengajuanPage() {
  const toast = useToast()
  const [draft, setDraft] = useState({ search: '', status: '' })
  const [filters, setFilters] = useState({ search: '', status: '' })
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [pending, setPending] = useState(null)
  const [processing, setProcessing] = useState(false)

  const { data, loading, error, reload } = useApi(
    () =>
      adminService.pengajuan({
        page,
        per_page: 10,
        search: filters.search || undefined,
        status: filters.status || undefined,
      }),
    [page, filters.search, filters.status],
  )

  const openDetail = (item) => {
    setSelected(item)
    setReason('')
    setReasonError('')
  }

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

  const askApprove = () => {
    setPending({ type: 'setujui', item: selected })
    setSelected(null)
  }

  const askReject = () => {
    if (!reason.trim()) {
      setReasonError('Alasan penolakan wajib diisi.')
      return
    }
    setPending({ type: 'tolak', item: selected, reason: reason.trim() })
    setSelected(null)
  }

  const confirm = async () => {
    if (!pending) return
    setProcessing(true)
    try {
      if (pending.type === 'setujui') {
        await adminService.setujuiPengajuan(pending.item.id)
        toast.success('Pengajuan disetujui dan lowongan telah dipublikasikan.')
      } else {
        await adminService.tolakPengajuan(pending.item.id, {
          alasan_penolakan: pending.reason,
        })
        toast.success('Pengajuan ditolak dan alasan telah dikirim ke dosen.')
      }
      setPending(null)
      reload()
    } catch (err) {
      toast.error(extractFieldErrors(err).message)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Pengajuan Lowongan"
        description="Tinjau pengajuan lowongan dari dosen. Pengajuan yang disetujui langsung dipublikasikan sebagai lowongan aktif."
        breadcrumb={[{ label: 'Beranda', to: '/admin' }, { label: 'Pengajuan Lowongan' }]}
      />

      <FilterBar columns={3} onSubmit={applyFilter}>
        <Input
          label="Cari pengajuan"
          placeholder="Judul, program studi, atau nama dosen"
          icon={Search}
          value={draft.search}
          onChange={(event) =>
            setDraft((current) => ({ ...current, search: event.target.value }))
          }
        />
        <Select
          label="Status"
          value={draft.status}
          onChange={(event) =>
            setDraft((current) => ({ ...current, status: event.target.value }))
          }
          options={STATUS_FILTERS}
        />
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
        <TableSkeleton rows={5} cols={7} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <Card className="overflow-hidden">
            <TableWrapper>
              <Table minWidth="64rem">
                <THead>
                  <TR>
                    <TH>Dosen</TH>
                    <TH>Lowongan</TH>
                    <TH>Periode</TH>
                    <TH>Kuota</TH>
                    <TH>Status</TH>
                    <TH>Diajukan</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <p className="font-semibold text-slate-800">
                          {item.dosen?.nama || '-'}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">{item.dosen?.nidn}</p>
                      </TD>
                      <TD>
                        <p className="font-semibold text-slate-800">{item.judul}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{item.program_studi}</p>
                      </TD>
                      <TD>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-600">
                          <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                          {formatDate(item.periode_mulai, { short: true })} sampai{' '}
                          {formatDate(item.periode_selesai, { short: true })}
                        </span>
                      </TD>
                      <TD className="text-center text-sm font-semibold">{item.kuota}</TD>
                      <TD>
                        <PengajuanStatusBadge status={item.status} />
                      </TD>
                      <TD className="whitespace-nowrap text-xs text-slate-600">
                        {formatDate(item.created_at, { short: true })}
                      </TD>
                      <TD className="text-right">
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={ClipboardList}
                          onClick={() => openDetail(item)}
                        >
                          Tinjau
                        </Button>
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
            icon={ClipboardList}
            title="Tidak ada pengajuan"
            description={
              filters.search || filters.status
                ? 'Tidak ada pengajuan yang cocok dengan penyaringan.'
                : 'Belum ada dosen yang mengajukan lowongan baru.'
            }
          />
        </Card>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Detail Pengajuan Lowongan"
        size="lg"
        footer={
          selected?.status === 'diajukan' ? (
            <>
              <Button variant="secondary" onClick={() => setSelected(null)}>
                Tutup
              </Button>
              <Button variant="danger" icon={XCircle} onClick={askReject}>
                Tolak
              </Button>
              <Button variant="success" icon={CheckCircle2} onClick={askApprove}>
                Setujui
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => setSelected(null)}>
              Tutup
            </Button>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-base font-semibold text-slate-900">{selected.judul}</p>
                <p className="mt-0.5 text-sm text-slate-500">
                  {selected.program_studi} • kuota {selected.kuota}
                </p>
              </div>
              <PengajuanStatusBadge status={selected.status} />
            </div>

            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-slate-500">Dosen pengaju</dt>
                <dd className="mt-0.5 text-slate-800">
                  {selected.dosen?.nama || '-'} ({selected.dosen?.nidn || '-'})
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Periode</dt>
                <dd className="mt-0.5 text-slate-800">
                  {formatDate(selected.periode_mulai)} sampai{' '}
                  {formatDate(selected.periode_selesai)}
                </dd>
              </div>
            </dl>

            <div>
              <p className="text-xs font-medium text-slate-500">Deskripsi</p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {selected.deskripsi}
              </p>
            </div>

            {selected.status === 'ditolak' && selected.alasan_penolakan && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <p className="font-medium">Alasan penolakan</p>
                <p className="mt-1 leading-relaxed">{selected.alasan_penolakan}</p>
              </div>
            )}

            {selected.status === 'disetujui' && selected.lowongan && (
              <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                Dipublikasikan sebagai lowongan {selected.lowongan.kode_lowongan}.
              </div>
            )}

            {selected.status === 'diajukan' && (
              <Textarea
                label="Alasan penolakan"
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value)
                  setReasonError('')
                }}
                error={reasonError}
                rows={3}
                placeholder="Wajib diisi jika pengajuan ditolak."
              />
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        onConfirm={confirm}
        loading={processing}
        variant={pending?.type === 'setujui' ? 'success' : 'danger'}
        title={pending?.type === 'setujui' ? 'Setujui pengajuan' : 'Tolak pengajuan'}
        confirmLabel={pending?.type === 'setujui' ? 'Ya, setujui' : 'Ya, tolak'}
        description={
          pending?.type === 'setujui'
            ? `Pengajuan "${pending?.item?.judul || ''}" akan disetujui dan langsung dipublikasikan sebagai lowongan aktif.`
            : `Pengajuan "${pending?.item?.judul || ''}" akan ditolak dengan alasan: "${pending?.reason || ''}".`
        }
      />
    </div>
  )
}
