import { useEffect, useState } from 'react'
import { GraduationCap, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useToast } from '../../context/ToastContext'
import { adminService } from '../../services/adminService'
import PageHeader from '../../components/ui/PageHeader'
import UserTabs from '../../components/ui/UserTabs'
import FilterBar from '../../components/ui/FilterBar'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Checkbox, Input } from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { TableSkeleton } from '../../components/ui/Loading'
import { extractFieldErrors } from '../../utils/format'

function emptyForm() {
  return {
    nama: '',
    email: '',
    password: '',
    nidn: '',
    program_studi: '',
    jabatan_fungsional: '',
    no_hp: '',
    is_active: true,
  }
}

export default function DosenPage() {
  const toast = useToast()
  const [draft, setDraft] = useState({ search: '', program_studi: '' })
  const [filters, setFilters] = useState({ search: '', program_studi: '' })
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useApi(
    () =>
      adminService.dosen({
        page,
        per_page: 10,
        search: filters.search || undefined,
        program_studi: filters.program_studi || undefined,
      }),
    [page, filters.search, filters.program_studi],
  )

  const applyFilter = (event) => {
    event.preventDefault()
    setPage(1)
    setFilters({ ...draft })
  }

  const resetFilter = () => {
    const empty = { search: '', program_studi: '' }
    setDraft(empty)
    setFilters(empty)
    setPage(1)
  }

  const handleDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await adminService.deleteDosen(pendingDelete.id)
      toast.success('Akun dosen berhasil dihapus.')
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
        title="Manajemen Dosen"
        description="Kelola akun dosen yang bertugas menilai calon asisten dosen."
        breadcrumb={[{ label: 'Beranda', to: '/admin' }, { label: 'Dosen' }]}
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            Tambah Dosen
          </Button>
        }
      />
      <UserTabs />

      <FilterBar columns={3} onSubmit={applyFilter}>
        <Input
          label="Cari dosen"
          placeholder="Nama, email, atau NIDN"
          icon={Search}
          value={draft.search}
          onChange={(event) =>
            setDraft((current) => ({ ...current, search: event.target.value }))
          }
        />
        <Input
          label="Program studi"
          placeholder="Semua program studi"
          value={draft.program_studi}
          onChange={(event) =>
            setDraft((current) => ({ ...current, program_studi: event.target.value }))
          }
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
        <TableSkeleton rows={5} cols={6} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <Card className="overflow-hidden">
            <TableWrapper>
              <Table minWidth="56rem">
                <THead>
                  <TR>
                    <TH>Dosen</TH>
                    <TH>Program Studi</TH>
                    <TH>Jabatan</TH>
                    <TH>Penugasan</TH>
                    <TH>Penilaian</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <div>
                          <p className="font-semibold text-slate-800">{item.nama}</p>
                          <p className="text-xs text-slate-500">{item.nidn}</p>
                          <p className="text-xs text-slate-500">{item.email}</p>
                        </div>
                      </TD>
                      <TD className="text-sm">{item.program_studi}</TD>
                      <TD className="text-sm">{item.jabatan_fungsional || '-'}</TD>
                      <TD className="text-center">
                        <Badge tone="brand">{item.jumlah_penugasan ?? 0}</Badge>
                      </TD>
                      <TD className="text-center">
                        <Badge tone="info">{item.jumlah_penilaian ?? 0}</Badge>
                      </TD>
                      <TD>
                        <Badge tone={item.is_active ? 'success' : 'danger'} dot>
                          {item.is_active ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </TD>
                      <TD>
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="icon-sm"
                            variant="secondary"
                            aria-label="Ubah dosen"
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
                            aria-label="Hapus dosen"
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
            icon={GraduationCap}
            title="Dosen tidak ditemukan"
            description={
              filters.search || filters.program_studi
                ? 'Tidak ada data yang cocok dengan penyaringan yang dipilih.'
                : 'Belum ada akun dosen. Tambahkan dosen untuk dapat ditugaskan menilai.'
            }
            action={
              <Button icon={Plus} onClick={() => { setEditing(null); setModalOpen(true) }}>
                Tambah Dosen
              </Button>
            }
          />
        </Card>
      )}

      <DosenFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        dosen={editing}
        onSaved={() => {
          setModalOpen(false)
          reload()
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        title="Hapus akun dosen"
        description={`Akun "${pendingDelete?.nama || ''}" akan dihapus permanen. Dosen dengan penugasan, penilaian, atau riwayat pengajuan lowongan tidak dapat dihapus; nonaktifkan sebagai gantinya.`}
        confirmLabel="Hapus akun"
        loading={deleting}
      />
    </div>
  )
}

function DosenFormModal({ open, onClose, dosen, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    if (dosen) {
      setForm({
        nama: dosen.nama || '',
        email: dosen.email || '',
        password: '',
        nidn: dosen.nidn || '',
        program_studi: dosen.program_studi || '',
        jabatan_fungsional: dosen.jabatan_fungsional || '',
        no_hp: dosen.no_hp || '',
        is_active: dosen.is_active ?? true,
      })
    } else {
      setForm(emptyForm())
    }
    setErrors({})
  }, [open, dosen])

  const setField = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (form.nama.trim().length < 3) nextErrors.nama = 'Nama minimal 3 karakter.'
    if (!form.email.trim()) nextErrors.email = 'Email wajib diisi.'
    if (!dosen && form.password.length < 8) nextErrors.password = 'Password minimal 8 karakter.'
    if (form.nidn.trim().length < 4) nextErrors.nidn = 'NIDN minimal 4 karakter.'
    if (!form.program_studi.trim()) nextErrors.program_studi = 'Program studi wajib diisi.'
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    const payload = {
      nama: form.nama.trim(),
      email: form.email.trim(),
      nidn: form.nidn.trim(),
      program_studi: form.program_studi.trim(),
      jabatan_fungsional: form.jabatan_fungsional,
      no_hp: form.no_hp,
      is_active: Boolean(form.is_active),
    }
    if (!dosen) payload.password = form.password

    setSaving(true)
    setErrors({})
    try {
      if (dosen) await adminService.updateDosen(dosen.id, payload)
      else await adminService.createDosen(payload)
      toast.success(dosen ? 'Data dosen diperbarui.' : 'Akun dosen berhasil dibuat.')
      onSaved?.()
    } catch (error) {
      const parsed = extractFieldErrors(error)
      setErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={dosen ? 'Ubah Data Dosen' : 'Tambah Dosen'}
      description="Dosen dapat ditugaskan pada lowongan dan memberikan penilaian calon asisten."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button onClick={submit} loading={saving}>
            {dosen ? 'Simpan Perubahan' : 'Buat Akun'}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Nama lengkap"
            value={form.nama}
            onChange={setField('nama')}
            error={errors.nama}
            required
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={setField('email')}
            error={errors.email}
            required
          />
        </div>
        {!dosen && (
          <Input
            label="Password awal"
            type="password"
            value={form.password}
            onChange={setField('password')}
            error={errors.password}
            hint="Minimal 8 karakter, kombinasi huruf dan angka."
            required
            autoComplete="new-password"
          />
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="NIDN"
            value={form.nidn}
            onChange={setField('nidn')}
            error={errors.nidn}
            required
          />
          <Input
            label="Program studi"
            value={form.program_studi}
            onChange={setField('program_studi')}
            error={errors.program_studi}
            required
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Jabatan fungsional"
            value={form.jabatan_fungsional}
            onChange={setField('jabatan_fungsional')}
            placeholder="Lektor, Asisten Ahli, ..."
          />
          <Input label="Nomor HP" value={form.no_hp} onChange={setField('no_hp')} />
        </div>
        {dosen && (
          <Checkbox
            label="Akun aktif"
            description="Akun nonaktif tidak dapat masuk dan tidak menerima penugasan baru."
            checked={Boolean(form.is_active)}
            onChange={setField('is_active')}
          />
        )}
      </form>
    </Modal>
  )
}
