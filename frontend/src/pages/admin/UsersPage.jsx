import { useState } from 'react'
import { KeyRound, Search, ShieldCheck, ShieldOff, Users } from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { adminService } from '../../services/adminService'
import PageHeader from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import { Input } from '../../components/ui/Input'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { TableSkeleton } from '../../components/ui/Loading'
import { extractFieldErrors, formatDate, ROLE_LABELS } from '../../utils/format'

const ROLE_TONES = {
  mahasiswa: 'brand',
  dosen: 'info',
  admin: 'purple',
}

export default function UsersPage() {
  const { user: currentUser } = useAuth()
  const toast = useToast()
  const [draft, setDraft] = useState({ search: '', role: '' })
  const [filters, setFilters] = useState({ search: '', role: '' })
  const [page, setPage] = useState(1)
  const [updatingId, setUpdatingId] = useState(null)
  const [resetTarget, setResetTarget] = useState(null)
  const [resetForm, setResetForm] = useState({ password: '', konfirmasi: '' })
  const [resetErrors, setResetErrors] = useState({})
  const [resetting, setResetting] = useState(false)

  const { data, loading, error, reload } = useApi(
    () =>
      adminService.users({
        page,
        per_page: 20,
        search: filters.search || undefined,
        role: filters.role || undefined,
      }),
    [page, filters.search, filters.role],
  )

  const applyFilter = (event) => {
    event.preventDefault()
    setPage(1)
    setFilters({ ...draft })
  }

  const resetFilter = () => {
    const empty = { search: '', role: '' }
    setDraft(empty)
    setFilters(empty)
    setPage(1)
  }

  const toggleStatus = async (item) => {
    setUpdatingId(item.id)
    try {
      await adminService.updateUserStatus(item.id, !item.is_active)
      toast.success(
        !item.is_active
          ? `Akun ${item.nama} diaktifkan.`
          : `Akun ${item.nama} dinonaktifkan.`,
      )
      reload({ silent: true })
    } catch (err) {
      toast.error(extractFieldErrors(err).message)
    } finally {
      setUpdatingId(null)
    }
  }

  const openReset = (item) => {
    setResetTarget(item)
    setResetForm({ password: '', konfirmasi: '' })
    setResetErrors({})
  }

  const submitReset = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (resetForm.password.length < 8) {
      nextErrors.password = 'Password minimal 8 karakter.'
    }
    if (!/[A-Za-z]/.test(resetForm.password) || !/\d/.test(resetForm.password)) {
      nextErrors.password = 'Password harus mengandung huruf dan angka.'
    }
    if (resetForm.password !== resetForm.konfirmasi) {
      nextErrors.konfirmasi = 'Konfirmasi password tidak cocok.'
    }
    if (Object.keys(nextErrors).length) {
      setResetErrors(nextErrors)
      return
    }
    setResetting(true)
    setResetErrors({})
    try {
      await adminService.resetPassword(resetTarget.id, resetForm.password)
      toast.success(`Password ${resetTarget.nama} berhasil direset.`)
      setResetTarget(null)
    } catch (err) {
      const parsed = extractFieldErrors(err)
      setResetErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setResetting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Akun Pengguna"
        description="Kelola status aktif seluruh akun dan reset password pengguna."
        breadcrumb={[{ label: 'Dashboard', to: '/admin' }, { label: 'Akun Pengguna' }]}
      />

      <Card className="mb-5 p-4">
        <form onSubmit={applyFilter} className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
          <div>
            <label htmlFor="cari-user" className="field-label">
              Cari pengguna
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="cari-user"
                className="field-input pl-10"
                placeholder="Nama atau email"
                value={draft.search}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, search: event.target.value }))
                }
              />
            </div>
          </div>
          <div>
            <label htmlFor="role-user" className="field-label">
              Peran
            </label>
            <select
              id="role-user"
              className="field-input"
              value={draft.role}
              onChange={(event) =>
                setDraft((current) => ({ ...current, role: event.target.value }))
              }
            >
              <option value="">Semua peran</option>
              <option value="mahasiswa">Mahasiswa</option>
              <option value="dosen">Dosen</option>
              <option value="admin">Administrator</option>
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
        <TableSkeleton rows={6} cols={5} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <Card className="overflow-hidden">
            <TableWrapper>
              <Table>
                <THead>
                  <TR>
                    <TH>Pengguna</TH>
                    <TH>Peran</TH>
                    <TH>Terdaftar</TH>
                    <TH>Status</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => {
                    const isSelf = item.id === currentUser?.id
                    return (
                      <TR key={item.id}>
                        <TD>
                          <div className="min-w-[200px]">
                            <p className="font-semibold text-slate-800">{item.nama}</p>
                            <p className="text-xs text-slate-500">{item.email}</p>
                          </div>
                        </TD>
                        <TD>
                          <Badge tone={ROLE_TONES[item.role] || 'neutral'}>
                            {ROLE_LABELS[item.role] || item.role}
                          </Badge>
                        </TD>
                        <TD className="whitespace-nowrap text-xs text-slate-500">
                          {formatDate(item.created_at, { short: true })}
                        </TD>
                        <TD>
                          <Badge tone={item.is_active ? 'success' : 'danger'} dot>
                            {item.is_active ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </TD>
                        <TD>
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="xs"
                              variant="secondary"
                              icon={KeyRound}
                              onClick={() => openReset(item)}
                            >
                              Reset Password
                            </Button>
                            <Button
                              size="xs"
                              variant={item.is_active ? 'danger' : 'success'}
                              icon={item.is_active ? ShieldOff : ShieldCheck}
                              loading={updatingId === item.id}
                              disabled={isSelf}
                              title={isSelf ? 'Tidak dapat menonaktifkan akun sendiri' : undefined}
                              onClick={() => toggleStatus(item)}
                            >
                              {item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                            </Button>
                          </div>
                        </TD>
                      </TR>
                    )
                  })}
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
            title="Pengguna tidak ditemukan"
            description="Tidak ada akun yang cocok dengan filter yang dipilih."
          />
        </Card>
      )}

      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset Password Pengguna"
        description={`Tetapkan password baru untuk ${resetTarget?.nama || 'pengguna'}. Pengguna akan menerima notifikasi.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetTarget(null)} disabled={resetting}>
              Batal
            </Button>
            <Button onClick={submitReset} loading={resetting}>
              Reset Password
            </Button>
          </>
        }
      >
        <form onSubmit={submitReset} className="space-y-4" noValidate>
          <Input
            label="Password baru"
            type="password"
            value={resetForm.password}
            onChange={(event) => {
              setResetForm((current) => ({ ...current, password: event.target.value }))
              setResetErrors((current) => ({ ...current, password: undefined }))
            }}
            error={resetErrors.password}
            hint="Minimal 8 karakter, mengandung huruf dan angka."
            autoComplete="new-password"
            required
          />
          <Input
            label="Konfirmasi password"
            type="password"
            value={resetForm.konfirmasi}
            onChange={(event) => {
              setResetForm((current) => ({ ...current, konfirmasi: event.target.value }))
              setResetErrors((current) => ({ ...current, konfirmasi: undefined }))
            }}
            error={resetErrors.konfirmasi}
            autoComplete="new-password"
            required
          />
        </form>
      </Modal>
    </div>
  )
}
