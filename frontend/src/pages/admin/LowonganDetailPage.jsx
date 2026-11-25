import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  Megaphone,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useToast } from '../../context/ToastContext'
import { adminService } from '../../services/adminService'
import PageHeader from '../../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Button, { buttonClasses } from '../../components/ui/Button'
import { LowonganStatusBadge, StatusBadge, SeleksiStatusBadge } from '../../components/ui/Badge'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Checkbox, Input, Textarea } from '../../components/ui/Input'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { PageLoader } from '../../components/ui/Loading'
import LowonganFormModal from '../../components/admin/LowonganFormModal'
import {
  extractFieldErrors,
  formatDate,
  formatDateTime,
  formatScore,
} from '../../utils/format'

export default function LowonganDetailPage() {
  const { id } = useParams()
  const toast = useToast()
  const { data, loading, error, reload } = useApi(
    () => adminService.detailLowongan(id),
    [id],
  )
  const [editOpen, setEditOpen] = useState(false)
  const [persyaratanModal, setPersyaratanModal] = useState(null)
  const [persyaratanForm, setPersyaratanForm] = useState({
    nama: '',
    deskripsi: '',
    wajib: true,
  })
  const [persyaratanErrors, setPersyaratanErrors] = useState({})
  const [savingPersyaratan, setSavingPersyaratan] = useState(false)
  const [pendingPersyaratanDelete, setPendingPersyaratanDelete] = useState(null)
  const [deletingPersyaratan, setDeletingPersyaratan] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)
  const [dosenOptions, setDosenOptions] = useState([])
  const [selectedDosen, setSelectedDosen] = useState([])
  const [loadingDosen, setLoadingDosen] = useState(false)
  const [savingAssign, setSavingAssign] = useState(false)

  useEffect(() => {
    if (!assignOpen) return
    setLoadingDosen(true)
    adminService
      .dosen({ page: 1, per_page: 100 })
      .then((res) => setDosenOptions(res.data.items || []))
      .catch(() => toast.error('Gagal memuat daftar dosen.'))
      .finally(() => setLoadingDosen(false))
  }, [assignOpen])

  if (loading) return <PageLoader label="Memuat detail lowongan..." />
  if (error) {
    return (
      <div>
        <PageHeader
          title="Detail Lowongan"
          breadcrumb={[
            { label: 'Dashboard', to: '/admin' },
            { label: 'Lowongan', to: '/admin/lowongan' },
            { label: 'Detail' },
          ]}
        />
        <ErrorState message={error.message} onRetry={reload} />
      </div>
    )
  }

  const lowongan = data || {}
  const persyaratan = lowongan.persyaratan || []
  const dosen = lowongan.dosen || []
  const pendaftaran = lowongan.pendaftaran || []
  const seleksi = lowongan.seleksi || []
  const pengumuman = lowongan.pengumuman || []

  const openPersyaratan = (item) => {
    setPersyaratanModal(item || { isNew: true })
    setPersyaratanForm({
      nama: item?.nama || '',
      deskripsi: item?.deskripsi || '',
      wajib: item?.wajib ?? true,
    })
    setPersyaratanErrors({})
  }

  const submitPersyaratan = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (persyaratanForm.nama.trim().length < 3) {
      nextErrors.nama = 'Nama persyaratan minimal 3 karakter.'
    }
    if (Object.keys(nextErrors).length) {
      setPersyaratanErrors(nextErrors)
      return
    }
    setSavingPersyaratan(true)
    setPersyaratanErrors({})
    try {
      const payload = {
        nama: persyaratanForm.nama.trim(),
        deskripsi: persyaratanForm.deskripsi,
        wajib: Boolean(persyaratanForm.wajib),
      }
      if (persyaratanModal?.isNew) {
        await adminService.createPersyaratan(lowongan.id, payload)
        toast.success('Persyaratan berhasil ditambahkan.')
      } else {
        await adminService.updatePersyaratan(persyaratanModal.id, payload)
        toast.success('Persyaratan berhasil diperbarui.')
      }
      setPersyaratanModal(null)
      reload({ silent: true })
    } catch (err) {
      const parsed = extractFieldErrors(err)
      setPersyaratanErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSavingPersyaratan(false)
    }
  }

  const deletePersyaratan = async () => {
    if (!pendingPersyaratanDelete) return
    setDeletingPersyaratan(true)
    try {
      await adminService.deletePersyaratan(pendingPersyaratanDelete.id)
      toast.success('Persyaratan berhasil dihapus.')
      setPendingPersyaratanDelete(null)
      reload({ silent: true })
    } catch (err) {
      toast.error(extractFieldErrors(err).message)
    } finally {
      setDeletingPersyaratan(false)
    }
  }

  const openAssign = () => {
    setSelectedDosen(dosen.map((item) => item.id))
    setAssignOpen(true)
  }

  const toggleDosen = (dosenId) => {
    setSelectedDosen((current) =>
      current.includes(dosenId)
        ? current.filter((item) => item !== dosenId)
        : [...current, dosenId],
    )
  }

  const submitAssign = async () => {
    setSavingAssign(true)
    try {
      await adminService.assignDosen(lowongan.id, selectedDosen)
      toast.success('Penugasan dosen berhasil diperbarui.')
      setAssignOpen(false)
      reload({ silent: true })
    } catch (err) {
      toast.error(extractFieldErrors(err).message)
    } finally {
      setSavingAssign(false)
    }
  }

  return (
    <div>
      <PageHeader
        title={lowongan.judul || 'Detail Lowongan'}
        description={`${lowongan.kode_lowongan || '-'} • ${lowongan.program_studi || '-'}`}
        breadcrumb={[
          { label: 'Dashboard', to: '/admin' },
          { label: 'Lowongan', to: '/admin/lowongan' },
          { label: 'Detail' },
        ]}
        actions={
          <>
            <Link to="/admin/lowongan" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Link>
            <Button size="sm" variant="secondary" icon={Pencil} onClick={() => setEditOpen(true)}>
              Ubah Lowongan
            </Button>
            <LowonganStatusBadge status={lowongan.status} />
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Pendaftar
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {lowongan.jumlah_pendaftar ?? pendaftaran.length}
          </p>
        </div>
        <div className="surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Kuota / Sisa
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {lowongan.kuota}
            <span className="ml-2 text-sm font-semibold text-slate-500">
              sisa {lowongan.sisa_kuota ?? '-'}
            </span>
          </p>
        </div>
        <div className="surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Dosen Penilai
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{dosen.length}</p>
        </div>
        <div className="surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Jadwal Seleksi
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{seleksi.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Informasi Lowongan" icon={Briefcase} />
            <CardBody>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {lowongan.deskripsi}
              </p>
              <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-3">
                <Info label="Periode Mulai" value={formatDate(lowongan.periode_mulai)} />
                <Info label="Periode Selesai" value={formatDate(lowongan.periode_selesai)} />
                <Info label="Dibuat" value={formatDate(lowongan.created_at, { short: true })} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Persyaratan Dokumen"
              description="Persyaratan wajib harus diunggah mahasiswa sebelum verifikasi."
              icon={FileText}
              action={
                <Button size="xs" variant="outline" icon={Plus} onClick={() => openPersyaratan(null)}>
                  Tambah
                </Button>
              }
            />
            {persyaratan.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="Belum ada persyaratan"
                description="Tambahkan persyaratan agar mahasiswa mengetahui dokumen yang harus diunggah."
                action={<Button size="sm" icon={Plus} onClick={() => openPersyaratan(null)}>Tambah Persyaratan</Button>}
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {persyaratan.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-3 px-5 py-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-800">{item.nama}</p>
                        <Badge tone={item.wajib ? 'danger' : 'neutral'}>
                          {item.wajib ? 'Wajib' : 'Opsional'}
                        </Badge>
                      </div>
                      {item.deskripsi && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {item.deskripsi}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Ubah persyaratan"
                        onClick={() => openPersyaratan(item)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="text-red-600 hover:bg-red-50"
                        aria-label="Hapus persyaratan"
                        onClick={() => setPendingPersyaratanDelete(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <CardHeader
              title="Pendaftar"
              description="Mahasiswa yang mendaftar pada lowongan ini."
              icon={Users}
              action={
                <Link to={`/admin/pendaftaran?lowongan_id=${lowongan.id}`} className="inline-flex min-h-8 items-center text-xs font-semibold text-brand-600 hover:underline">
                  Kelola pendaftaran
                </Link>
              }
            />
            {pendaftaran.length === 0 ? (
              <EmptyState
                icon={Users}
                title="Belum ada pendaftar"
                description="Pendaftar akan muncul setelah mahasiswa mengirim lamaran."
              />
            ) : (
              <TableWrapper>
                <Table minWidth="52rem">
                  <THead>
                    <TR>
                      <TH>Mahasiswa</TH>
                      <TH>Tanggal</TH>
                      <TH>Kelengkapan</TH>
                      <TH>Nilai</TH>
                      <TH>Status</TH>
                      <TH className="text-right">Aksi</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {pendaftaran.map((item) => (
                      <TR key={item.id}>
                        <TD>
                          <p className="font-semibold text-slate-800">
                            {item.mahasiswa?.nama || '-'}
                          </p>
                          <p className="text-xs text-slate-500">{item.mahasiswa?.nim || '-'}</p>
                        </TD>
                        <TD className="whitespace-nowrap text-xs">
                          {formatDate(item.tanggal_daftar, { short: true })}
                        </TD>
                        <TD>
                          <Badge tone={item.dokumen_lengkap ? 'success' : 'warning'}>
                            {item.dokumen_lengkap ? 'Lengkap' : 'Belum lengkap'}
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
                          </Link>
                        </TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </TableWrapper>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Dosen Penilai"
              icon={GraduationCap}
              action={
                <Button size="xs" variant="outline" icon={Users} onClick={openAssign}>
                  Atur
                </Button>
              }
            />
            <CardBody>
              {dosen.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Belum ada dosen ditugaskan. Dosen diperlukan untuk menilai calon asisten.
                </p>
              ) : (
                <div className="space-y-3">
                  {dosen.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {item.nama}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.nidn} • {item.program_studi}
                        </p>
                      </div>
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Jadwal Seleksi" icon={CalendarDays} />
            <CardBody>
              {seleksi.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada jadwal seleksi.</p>
              ) : (
                <div className="space-y-3">
                  {seleksi.map((item) => (
                    <div key={item.id} className="rounded-md border border-slate-200 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">{item.tahap}</p>
                        <SeleksiStatusBadge status={item.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.mahasiswa_nama || '-'}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <Clock3 className="h-3 w-3" />
                        {formatDateTime(item.jadwal)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              <Link
                to="/admin/seleksi"
                className={buttonClasses({ size: 'sm', variant: 'secondary', className: 'mt-4 w-full' })}
              >
                Kelola Seleksi
                <ArrowRight className="h-4 w-4" />
              </Link>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Pengumuman" icon={Megaphone} />
            <CardBody>
              {pengumuman.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Belum ada pengumuman untuk lowongan ini.
                </p>
              ) : (
                <div className="space-y-3">
                  {pengumuman.map((item) => (
                    <div key={item.id} className="rounded-md border border-slate-200 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">{item.judul}</p>
                        <Badge tone={item.is_published ? 'success' : 'warning'} dot>
                          {item.is_published ? 'Publik' : 'Draft'}
                        </Badge>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {item.isi}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              <Link
                to="/admin/pengumuman"
                className={buttonClasses({ size: 'sm', variant: 'secondary', className: 'mt-4 w-full' })}
              >
                Kelola Pengumuman
                <ArrowRight className="h-4 w-4" />
              </Link>
            </CardBody>
          </Card>
        </div>
      </div>

      <LowonganFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        lowongan={lowongan}
        onSaved={() => reload({ silent: true })}
      />

      <Modal
        open={Boolean(persyaratanModal)}
        onClose={() => setPersyaratanModal(null)}
        title={persyaratanModal?.isNew ? 'Tambah Persyaratan' : 'Ubah Persyaratan'}
        description="Tentukan dokumen yang harus diunggah mahasiswa pada lowongan ini."
        footer={
          <>
            <Button variant="secondary" onClick={() => setPersyaratanModal(null)} disabled={savingPersyaratan}>
              Batal
            </Button>
            <Button onClick={submitPersyaratan} loading={savingPersyaratan}>
              Simpan
            </Button>
          </>
        }
      >
        <form onSubmit={submitPersyaratan} className="space-y-4" noValidate>
          <Input
            label="Nama persyaratan"
            value={persyaratanForm.nama}
            onChange={(event) => setPersyaratanForm((current) => ({ ...current, nama: event.target.value }))}
            error={persyaratanErrors.nama}
            placeholder="Contoh: Transkrip Nilai"
            required
          />
          <Textarea
            label="Deskripsi"
            rows={3}
            value={persyaratanForm.deskripsi}
            onChange={(event) => setPersyaratanForm((current) => ({ ...current, deskripsi: event.target.value }))}
            error={persyaratanErrors.deskripsi}
            placeholder="Keterangan tambahan mengenai dokumen ini"
          />
          <Checkbox
            label="Wajib diunggah"
            description="Pendaftaran tidak dapat diloloskan administrasi tanpa dokumen ini."
            checked={Boolean(persyaratanForm.wajib)}
            onChange={(event) =>
              setPersyaratanForm((current) => ({ ...current, wajib: event.target.checked }))
            }
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingPersyaratanDelete)}
        onClose={() => setPendingPersyaratanDelete(null)}
        onConfirm={deletePersyaratan}
        title="Hapus persyaratan"
        description={`Persyaratan "${pendingPersyaratanDelete?.nama || ''}" akan dihapus. Persyaratan yang sudah memiliki dokumen tidak dapat dihapus.`}
        confirmLabel="Hapus persyaratan"
        loading={deletingPersyaratan}
      />

      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Atur Dosen Penilai"
        description="Pilih dosen yang akan menilai calon asisten dosen pada lowongan ini."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignOpen(false)} disabled={savingAssign}>
              Batal
            </Button>
            <Button onClick={submitAssign} loading={savingAssign}>
              Simpan Penugasan
            </Button>
          </>
        }
      >
        {loadingDosen ? (
          <p className="text-sm text-slate-500">Memuat daftar dosen...</p>
        ) : dosenOptions.length === 0 ? (
          <p className="text-sm text-slate-500">
            Belum ada akun dosen. Tambahkan dosen terlebih dahulu melalui menu Dosen.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {dosenOptions.map((item) => (
              <Checkbox
                key={item.id}
                label={item.nama}
                description={`${item.nidn} • ${item.program_studi}`}
                checked={selectedDosen.includes(item.id)}
                onChange={() => toggleDosen(item.id)}
              />
            ))}
          </div>
        )}
        <p className="mt-4 text-xs text-slate-500">
          {selectedDosen.length} dosen dipilih. Dosen akan menerima notifikasi penugasan.
        </p>
      </Modal>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value || '-'}</p>
    </div>
  )
}
