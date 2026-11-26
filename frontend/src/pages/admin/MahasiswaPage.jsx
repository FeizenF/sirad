import { useEffect, useState } from 'react'
import { Pencil, Plus, Search, Trash2, Users } from 'lucide-react'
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
import { Checkbox, Input, Textarea } from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { TableSkeleton } from '../../components/ui/Loading'
import { extractFieldErrors, formatDate, formatScore } from '../../utils/format'

function emptyForm() {
  return {
    nama: '',
    email: '',
    password: '',
    nim: '',
    program_studi: '',
    fakultas: '',
    semester: 1,
    ipk: '',
    no_hp: '',
    alamat: '',
    is_active: true,
  }
}

export default function MahasiswaPage() {
  const toast = useToast()
  const [filters, setFilters] = useState({ search: '', program_studi: '' })
  const [draft, setDraft] = useState({ search: '', program_studi: '' })
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useApi(
    () =>
      adminService.mahasiswa({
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
      await adminService.deleteMahasiswa(pendingDelete.id)
      toast.success('Akun mahasiswa berhasil dihapus.')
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
        title="Manajemen Mahasiswa"
        description="Kelola akun mahasiswa, data akademik, dan status aktifnya."
        breadcrumb={[{ label: 'Beranda', to: '/admin' }, { label: 'Mahasiswa' }]}
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            Tambah Mahasiswa
          </Button>
        }
      />
      <UserTabs />

      <FilterBar columns={3} onSubmit={applyFilter}>
        <Input
          label="Cari mahasiswa"
          placeholder="Nama, email, atau NIM"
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
        <TableSkeleton rows={6} cols={6} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <Card className="overflow-hidden">
            <TableWrapper>
              <Table minWidth="56rem">
                <THead>
                  <TR>
                    <TH>Mahasiswa</TH>
                    <TH>Program Studi</TH>
                    <TH>Semester</TH>
                    <TH>IPK</TH>
                    <TH>Pendaftaran</TH>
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
                          <p className="text-xs text-slate-500">{item.nim}</p>
                          <p className="text-xs text-slate-500">{item.email}</p>
                        </div>
                      </TD>
                      <TD>
                        <p className="text-sm text-slate-700">{item.program_studi}</p>
                        <p className="text-xs text-slate-500">{item.fakultas || '-'}</p>
                      </TD>
                      <TD className="text-center text-sm">{item.semester}</TD>
                      <TD className="text-center text-sm font-semibold text-slate-800">
                        {formatScore(item.ipk)}
                      </TD>
                      <TD className="text-center">
                        <Badge tone="brand">{item.jumlah_pendaftaran ?? 0}</Badge>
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
                            aria-label="Ubah mahasiswa"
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
                            aria-label="Hapus mahasiswa"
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
            icon={Users}
            title="Mahasiswa tidak ditemukan"
            description={
              filters.search || filters.program_studi
                ? 'Tidak ada data yang cocok dengan penyaringan. Coba ubah kata kunci pencarian.'
                : 'Belum ada akun mahasiswa. Tambahkan akun pertama untuk memulai.'
            }
            action={<Button icon={Plus} onClick={() => { setEditing(null); setModalOpen(true) }}>Tambah Mahasiswa</Button>}
          />
        </Card>
      )}

      <MahasiswaFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        mahasiswa={editing}
        onSaved={() => {
          setModalOpen(false)
          reload()
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        title="Hapus akun mahasiswa"
        description={`Akun "${pendingDelete?.nama || ''}" akan dihapus permanen. Akun dengan riwayat pendaftaran tidak dapat dihapus; nonaktifkan sebagai gantinya.`}
        confirmLabel="Hapus akun"
        loading={deleting}
      />
    </div>
  )
}

function MahasiswaFormModal({ open, onClose, mahasiswa, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    if (mahasiswa) {
      setForm({
        nama: mahasiswa.nama || '',
        email: mahasiswa.email || '',
        password: '',
        nim: mahasiswa.nim || '',
        program_studi: mahasiswa.program_studi || '',
        fakultas: mahasiswa.fakultas || '',
        semester: mahasiswa.semester || 1,
        ipk: mahasiswa.ipk ?? '',
        no_hp: mahasiswa.no_hp || '',
        alamat: mahasiswa.alamat || '',
        is_active: mahasiswa.is_active ?? true,
      })
    } else {
      setForm(emptyForm())
    }
    setErrors({})
  }, [open, mahasiswa])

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
    if (!mahasiswa && form.password.length < 8) {
      nextErrors.password = 'Password minimal 8 karakter.'
    }
    if (!form.nim.trim()) nextErrors.nim = 'NIM wajib diisi.'
    if (!form.program_studi.trim()) nextErrors.program_studi = 'Program studi wajib diisi.'
    if (!form.semester) nextErrors.semester = 'Semester wajib diisi.'
    if (form.ipk === '' || Number(form.ipk) < 0 || Number(form.ipk) > 4) {
      nextErrors.ipk = 'IPK harus bernilai antara 0 dan 4.'
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    const payload = {
      nama: form.nama.trim(),
      email: form.email.trim(),
      nim: form.nim.trim(),
      program_studi: form.program_studi.trim(),
      fakultas: form.fakultas,
      semester: Number(form.semester),
      ipk: Number(form.ipk),
      no_hp: form.no_hp,
      alamat: form.alamat,
      is_active: Boolean(form.is_active),
    }
    if (!mahasiswa) payload.password = form.password

    setSaving(true)
    setErrors({})
    try {
      if (mahasiswa) await adminService.updateMahasiswa(mahasiswa.id, payload)
      else await adminService.createMahasiswa(payload)
      toast.success(mahasiswa ? 'Data mahasiswa diperbarui.' : 'Akun mahasiswa dibuat.')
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
      title={mahasiswa ? 'Ubah Data Mahasiswa' : 'Tambah Mahasiswa'}
      description={
        mahasiswa
          ? `Perbarui data akademik dan status akun ${mahasiswa.nama}.`
          : 'Akun baru akan langsung dapat digunakan untuk masuk.'
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button onClick={submit} loading={saving}>
            {mahasiswa ? 'Simpan Perubahan' : 'Buat Akun'}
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
        {!mahasiswa && (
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
            label="NIM"
            value={form.nim}
            onChange={setField('nim')}
            error={errors.nim}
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Fakultas"
            value={form.fakultas}
            onChange={setField('fakultas')}
          />
          <Input
            label="Semester"
            type="number"
            min="1"
            max="14"
            value={form.semester}
            onChange={setField('semester')}
            error={errors.semester}
            required
          />
          <Input
            label="IPK"
            type="number"
            step="0.01"
            min="0"
            max="4"
            value={form.ipk}
            onChange={setField('ipk')}
            error={errors.ipk}
            required
          />
        </div>
        <Input label="Nomor HP" value={form.no_hp} onChange={setField('no_hp')} />
        <Textarea
          label="Alamat"
          rows={2}
          value={form.alamat}
          onChange={setField('alamat')}
        />
        {mahasiswa && (
          <Checkbox
            label="Akun aktif"
            description="Akun nonaktif tidak dapat masuk ke sistem."
            checked={Boolean(form.is_active)}
            onChange={setField('is_active')}
          />
        )}
        {mahasiswa && (
          <p className="text-xs text-slate-500">
            Terakhir diperbarui: {formatDate(mahasiswa.created_at, { short: true })}
          </p>
        )}
      </form>
    </Modal>
  )
}
