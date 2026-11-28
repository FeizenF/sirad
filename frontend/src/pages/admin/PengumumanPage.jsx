import { useEffect, useState } from 'react'
import {
  Eye,
  Megaphone,
  Pencil,
  Plus,
  Send,
  Trash2,
  Undo2,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useToast } from '../../context/ToastContext'
import { adminService } from '../../services/adminService'
import PageHeader from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Checkbox, Input, Select, Textarea } from '../../components/ui/Input'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { TableSkeleton } from '../../components/ui/Loading'
import { extractFieldErrors, formatDateTime } from '../../utils/format'

const emptyForm = { lowongan_id: '', judul: '', isi: '', is_hasil: false }

export default function PengumumanPage() {
  const toast = useToast()
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [publishingId, setPublishingId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useApi(
    () => adminService.pengumuman({ page, per_page: 10 }),
    [page],
  )
  const { data: lowonganData } = useApi(
    () => adminService.lowongan({ page: 1, per_page: 100 }),
    [],
  )
  const lowonganOptions = lowonganData?.items || []

  useEffect(() => {
    if (lowonganOptions.length > 0 && !form.lowongan_id && !editing && modalOpen) {
      setForm((current) => ({
        ...current,
        lowongan_id: String(lowonganOptions[0].id),
      }))
    }
  }, [lowonganOptions, modalOpen, editing, form.lowongan_id])

  const openCreate = () => {
    setEditing(null)
    setForm({
      lowongan_id: lowonganOptions[0] ? String(lowonganOptions[0].id) : '',
      judul: '',
      isi: '',
      is_hasil: false,
    })
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      lowongan_id: String(item.lowongan_id),
      judul: item.judul || '',
      isi: item.isi || '',
      is_hasil: Boolean(item.is_hasil),
    })
    setErrors({})
    setModalOpen(true)
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!editing && !form.lowongan_id) nextErrors.lowongan_id = 'Lowongan wajib dipilih.'
    if (!form.judul.trim()) nextErrors.judul = 'Judul wajib diisi.'
    if (!form.isi.trim()) nextErrors.isi = 'Isi pengumuman wajib diisi.'
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }
    setSaving(true)
    setErrors({})
    try {
      if (editing) {
        await adminService.updatePengumuman(editing.id, {
          judul: form.judul,
          isi: form.isi,
          is_hasil: form.is_hasil,
        })
        toast.success('Pengumuman berhasil diperbarui.')
      } else {
        await adminService.createPengumuman({
          lowongan_id: Number(form.lowongan_id),
          judul: form.judul,
          isi: form.isi,
          is_hasil: form.is_hasil,
        })
        toast.success('Pengumuman berhasil dibuat.')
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

  const togglePublish = async (item) => {
    setPublishingId(item.id)
    try {
      const res = await adminService.publishPengumuman(item.id, !item.is_published)
      toast.success(res.message || 'Status publikasi diperbarui.')
      reload({ silent: true })
    } catch (err) {
      toast.error(extractFieldErrors(err).message)
    } finally {
      setPublishingId(null)
    }
  }

  const handleDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await adminService.deletePengumuman(pendingDelete.id)
      toast.success('Pengumuman berhasil dihapus.')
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
        title="Manajemen Pengumuman"
        description="Buat dan publikasikan pengumuman. Centang pengumuman hasil seleksi agar status akhir dibuka setelah publikasi."
        breadcrumb={[{ label: 'Beranda', to: '/admin' }, { label: 'Pengumuman' }]}
        actions={
          <Button icon={Plus} onClick={openCreate} disabled={lowonganOptions.length === 0}>
            Buat Pengumuman
          </Button>
        }
      />

      {lowonganOptions.length === 0 && !loading && (
        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Belum ada lowongan. Buat lowongan terlebih dahulu sebelum membuat pengumuman hasil.
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <Card className="overflow-hidden">
            <TableWrapper>
              <Table minWidth="52rem">
                <THead>
                  <TR>
                    <TH>Pengumuman</TH>
                    <TH>Lowongan</TH>
                    <TH>Publikasi</TH>
                    <TH>Dipublikasikan</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <div>
                          <p className="font-semibold text-slate-800">{item.judul}</p>
                          <Badge tone={item.is_hasil ? 'danger' : 'info'} dot className="mt-1">
                            {item.is_hasil ? 'Hasil Seleksi' : 'Jadwal'}
                          </Badge>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                            {item.isi}
                          </p>
                        </div>
                      </TD>
                      <TD className="text-sm">{item.lowongan_judul || '-'}</TD>
                      <TD>
                        <Badge tone={item.is_published ? 'success' : 'warning'} dot>
                          {item.is_published ? 'Dipublikasikan' : 'Draft'}
                        </Badge>
                      </TD>
                      <TD className="whitespace-nowrap text-xs text-slate-500">
                        {item.published_at
                          ? formatDateTime(item.published_at)
                          : 'Belum dipublikasikan'}
                      </TD>
                      <TD>
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Lihat pengumuman"
                            onClick={() => setViewing(item)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Ubah pengumuman"
                            onClick={() => openEdit(item)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="xs"
                            variant={item.is_published ? 'secondary' : 'success'}
                            icon={item.is_published ? Undo2 : Send}
                            loading={publishingId === item.id}
                            onClick={() => togglePublish(item)}
                          >
                            {item.is_published ? 'Tarik' : 'Publikasikan'}
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="text-red-600 hover:bg-red-50"
                            aria-label="Hapus pengumuman"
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
            icon={Megaphone}
            title="Belum ada pengumuman"
            description="Buat pengumuman hasil seleksi lalu publikasikan agar mahasiswa dan dosen dapat melihat hasilnya."
            action={
              lowonganOptions.length > 0 ? (
                <Button icon={Plus} onClick={openCreate}>
                  Buat Pengumuman
                </Button>
              ) : null
            }
          />
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Ubah Pengumuman' : 'Buat Pengumuman Hasil Seleksi'}
        description={
          editing
            ? 'Perubahan isi pengumuman akan langsung terlihat oleh pembaca.'
            : 'Pengumuman dibuat sebagai draft. Publikasikan setelah hasil seleksi final ditetapkan.'
        }
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Batal
            </Button>
            <Button onClick={submit} loading={saving}>
              {editing ? 'Simpan Perubahan' : 'Buat Pengumuman'}
            </Button>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Select
            label="Lowongan"
            value={form.lowongan_id}
            onChange={(event) =>
              setForm((current) => ({ ...current, lowongan_id: event.target.value }))
            }
            options={lowonganOptions.map((item) => ({
              value: item.id,
              label: `${item.kode_lowongan}, ${item.judul}`,
            }))}
            error={errors.lowongan_id}
            disabled={Boolean(editing)}
            hint={editing ? 'Lowongan tidak dapat diubah setelah pengumuman dibuat.' : undefined}
            placeholder="Pilih lowongan"
            required
          />
          <Input
            label="Judul pengumuman"
            value={form.judul}
            onChange={(event) =>
              setForm((current) => ({ ...current, judul: event.target.value }))
            }
            error={errors.judul}
            placeholder="Pengumuman Hasil Seleksi Asisten Dosen Semester Ganjil 2026"
            required
          />
          <Textarea
            label="Isi pengumuman"
            rows={8}
            value={form.isi}
            onChange={(event) =>
              setForm((current) => ({ ...current, isi: event.target.value }))
            }
            error={errors.isi}
            placeholder="Tuliskan hasil seleksi, daftar nama yang lulus, dan informasi penting lainnya."
            required
          />
          <Checkbox
            label="Pengumuman hasil seleksi"
            description="Centang jika pengumuman ini membuka status akhir Lulus/Tidak Lulus kepada mahasiswa."
            checked={form.is_hasil}
            onChange={(event) =>
              setForm((current) => ({ ...current, is_hasil: event.target.checked }))
            }
            disabled={Boolean(editing?.is_published)}
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.judul || 'Detail Pengumuman'}
        description={viewing?.lowongan_judul}
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setViewing(null)}>
            Tutup
          </Button>
        }
      >
        <div className="flex items-center gap-2">
          <Badge tone={viewing?.is_published ? 'success' : 'warning'} dot>
            {viewing?.is_published ? 'Dipublikasikan' : 'Draft'}
          </Badge>
          <Badge tone={viewing?.is_hasil ? 'danger' : 'info'} dot>
            {viewing?.is_hasil ? 'Hasil Seleksi' : 'Jadwal'}
          </Badge>
          {viewing?.published_at && (
            <span className="text-xs text-slate-500">
              {formatDateTime(viewing.published_at)}
            </span>
          )}
        </div>
        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {viewing?.isi}
        </p>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        title="Hapus pengumuman"
        description={`Pengumuman "${pendingDelete?.judul || ''}" akan dihapus permanen. Hasil seleksi mahasiswa akan kembali disembunyikan. Lanjutkan?`}
        confirmLabel="Hapus pengumuman"
        loading={deleting}
      />
    </div>
  )
}
