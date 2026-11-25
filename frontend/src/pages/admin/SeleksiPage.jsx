import { useEffect, useState } from 'react'
import { CalendarDays, Clock3, MapPin, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useToast } from '../../context/ToastContext'
import { adminService } from '../../services/adminService'
import PageHeader from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import { SeleksiStatusBadge } from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Input, Select, Textarea } from '../../components/ui/Input'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { TableSkeleton } from '../../components/ui/Loading'
import {
  extractFieldErrors,
  formatDateTime,
  toDateTimeInput,
} from '../../utils/format'

const emptyForm = {
  pendaftaran_id: '',
  tahap: 'Wawancara',
  jadwal: '',
  tempat: '',
  catatan: '',
  status: 'dijadwalkan',
}

export default function SeleksiPage() {
  const toast = useToast()
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [calonOptions, setCalonOptions] = useState([])
  const [loadingCalon, setLoadingCalon] = useState(false)

  const { data, loading, error, reload } = useApi(
    () =>
      adminService.seleksi({
        page,
        per_page: 20,
        status: status || undefined,
      }),
    [page, status],
  )

  useEffect(() => {
    if (!modalOpen || editing) return
    setLoadingCalon(true)
    adminService
      .pendaftaran({ page: 1, per_page: 100, status: 'lolos_administrasi' })
      .then((res) => setCalonOptions(res.data.items || []))
      .catch(() => toast.error('Gagal memuat daftar calon peserta seleksi.'))
      .finally(() => setLoadingCalon(false))
  }, [modalOpen, editing])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      pendaftaran_id: item.pendaftaran_id,
      tahap: item.tahap || '',
      jadwal: toDateTimeInput(item.jadwal),
      tempat: item.tempat || '',
      catatan: item.catatan || '',
      status: item.status || 'dijadwalkan',
    })
    setErrors({})
    setModalOpen(true)
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!editing && !form.pendaftaran_id) nextErrors.pendaftaran_id = 'Pilih pendaftar.'
    if (!form.tahap.trim()) nextErrors.tahap = 'Tahap seleksi wajib diisi.'
    if (!form.jadwal) nextErrors.jadwal = 'Jadwal seleksi wajib diisi.'
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    setSaving(true)
    setErrors({})
    try {
      if (editing) {
        await adminService.updateSeleksi(editing.id, {
          tahap: form.tahap,
          jadwal: form.jadwal,
          tempat: form.tempat,
          catatan: form.catatan,
          status: form.status,
        })
        toast.success('Jadwal seleksi diperbarui.')
      } else {
        await adminService.createSeleksi({
          pendaftaran_id: Number(form.pendaftaran_id),
          tahap: form.tahap,
          jadwal: form.jadwal,
          tempat: form.tempat,
          catatan: form.catatan,
        })
        toast.success('Jadwal seleksi berhasil dibuat.')
      }
      setModalOpen(false)
      reload()
    } catch (err) {
      const parsed = extractFieldErrors(err)
      setErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await adminService.deleteSeleksi(pendingDelete.id)
      toast.success('Jadwal seleksi dihapus.')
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
        title="Manajemen Seleksi"
        description="Atur jadwal wawancara dan tahapan seleksi bagi pendaftar yang lolos administrasi."
        breadcrumb={[{ label: 'Dashboard', to: '/admin' }, { label: 'Seleksi' }]}
        actions={
          <Button icon={Plus} onClick={openCreate}>
            Buat Jadwal Seleksi
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { value: '', label: 'Semua' },
          { value: 'dijadwalkan', label: 'Dijadwalkan' },
          { value: 'selesai', label: 'Selesai' },
          { value: 'dibatalkan', label: 'Dibatalkan' },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => {
              setStatus(item.value)
              setPage(1)
            }}
            className={
              status === item.value
                ? 'rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm'
                : 'rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50'
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={7} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <Card className="overflow-hidden">
            <TableWrapper>
              <Table minWidth="60rem">
                <THead>
                  <TR>
                    <TH>Mahasiswa</TH>
                    <TH>Lowongan</TH>
                    <TH>Tahap</TH>
                    <TH>Jadwal</TH>
                    <TH>Tempat</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <p className="font-semibold text-slate-800">
                          {item.mahasiswa_nama || '-'}
                        </p>
                      </TD>
                      <TD>
                        <p className="max-w-[15rem] truncate text-sm text-slate-700">
                          {item.lowongan_judul || '-'}
                        </p>
                      </TD>
                      <TD className="text-sm">{item.tahap}</TD>
                      <TD>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-600">
                          <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                          {formatDateTime(item.jadwal)}
                        </span>
                      </TD>
                      <TD>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {item.tempat || '-'}
                        </span>
                      </TD>
                      <TD>
                        <SeleksiStatusBadge status={item.status} />
                      </TD>
                      <TD>
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="icon-sm"
                            variant="secondary"
                            aria-label="Ubah jadwal"
                            onClick={() => openEdit(item)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="text-red-600 hover:bg-red-50"
                            aria-label="Hapus jadwal"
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
            icon={CalendarDays}
            title="Belum ada jadwal seleksi"
            description="Jadwal seleksi dapat dibuat setelah pendaftar lolos verifikasi administrasi."
            action={<Button icon={Plus} onClick={openCreate}>Buat Jadwal Seleksi</Button>}
          />
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Ubah Jadwal Seleksi' : 'Buat Jadwal Seleksi'}
        description={
          editing
            ? `Perbarui jadwal seleksi untuk ${editing.mahasiswa_nama || 'pendaftar'}.`
            : 'Pilih pendaftar yang telah lolos administrasi, lalu tentukan jadwal seleksinya.'
        }
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Batal
            </Button>
            <Button onClick={submit} loading={saving}>
              Simpan Jadwal
            </Button>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          {!editing && (
            <Select
              label="Pendaftar"
              value={form.pendaftaran_id}
              onChange={(event) =>
                setForm((current) => ({ ...current, pendaftaran_id: event.target.value }))
              }
              error={errors.pendaftaran_id}
              placeholder={loadingCalon ? 'Memuat pendaftar...' : 'Pilih pendaftar'}
              disabled={loadingCalon}
              options={calonOptions.map((item) => ({
                value: item.id,
                label: `${item.mahasiswa?.nama || '-'} — ${item.lowongan?.judul || '-'}`,
              }))}
              hint="Hanya pendaftar berstatus Lolos Administrasi yang dapat dijadwalkan."
              required
            />
          )}
          {!editing && !loadingCalon && calonOptions.length === 0 && (
            <p className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-800">
              Tidak ada pendaftar dengan status Lolos Administrasi. Verifikasi berkas terlebih
              dahulu melalui menu Pendaftaran.
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Tahap seleksi"
              value={form.tahap}
              onChange={(event) =>
                setForm((current) => ({ ...current, tahap: event.target.value }))
              }
              error={errors.tahap}
              placeholder="Wawancara"
              required
            />
            <Input
              label="Jadwal"
              type="datetime-local"
              value={form.jadwal}
              onChange={(event) =>
                setForm((current) => ({ ...current, jadwal: event.target.value }))
              }
              error={errors.jadwal}
              required
            />
          </div>
          <Input
            label="Tempat"
            value={form.tempat}
            onChange={(event) =>
              setForm((current) => ({ ...current, tempat: event.target.value }))
            }
            error={errors.tempat}
            placeholder="Ruang Rapat Fakultas / Daring via Zoom"
          />
          <Textarea
            label="Catatan"
            rows={3}
            value={form.catatan}
            onChange={(event) =>
              setForm((current) => ({ ...current, catatan: event.target.value }))
            }
            error={errors.catatan}
            placeholder="Informasi tambahan yang perlu diketahui peserta"
          />
          {editing && (
            <Select
              label="Status seleksi"
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({ ...current, status: event.target.value }))
              }
              options={[
                { value: 'dijadwalkan', label: 'Dijadwalkan' },
                { value: 'selesai', label: 'Selesai' },
                { value: 'dibatalkan', label: 'Dibatalkan' },
              ]}
            />
          )}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        title="Hapus jadwal seleksi"
        description={`Jadwal untuk ${pendingDelete?.mahasiswa_nama || 'pendaftar'} akan dihapus. Lanjutkan?`}
        confirmLabel="Hapus jadwal"
        loading={deleting}
      />
    </div>
  )
}
