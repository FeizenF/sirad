import { useEffect, useState } from 'react'
import { Briefcase, CalendarDays, Plus, Send, Users } from 'lucide-react'
import useApi from '../../hooks/useApi'
import { useToast } from '../../context/ToastContext'
import { dosenService } from '../../services/dosenService'
import PageHeader from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import { PengajuanStatusBadge } from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { TableSkeleton } from '../../components/ui/Loading'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { extractFieldErrors, formatDate } from '../../utils/format'

const STATUS_OPTIONS = [
  { value: '', label: 'Semua Status' },
  { value: 'diajukan', label: 'Menunggu Tinjauan' },
  { value: 'disetujui', label: 'Disetujui' },
  { value: 'ditolak', label: 'Ditolak' },
]

function emptyForm() {
  return {
    judul: '',
    deskripsi: '',
    program_studi: '',
    kuota: 1,
    periode_mulai: '',
    periode_selesai: '',
  }
}

export default function PengajuanPage() {
  const toast = useToast()
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const { data, loading, error, reload } = useApi(
    () =>
      dosenService.pengajuan({
        page,
        per_page: 10,
        status: status || undefined,
      }),
    [page, status],
  )

  useEffect(() => {
    if (!modalOpen) setForm(emptyForm())
  }, [modalOpen])

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (form.judul.trim().length < 5) nextErrors.judul = 'Judul minimal 5 karakter.'
    if (form.deskripsi.trim().length < 20) {
      nextErrors.deskripsi = 'Deskripsi minimal 20 karakter.'
    }
    if (!form.program_studi.trim()) nextErrors.program_studi = 'Program studi wajib diisi.'
    if (!form.kuota || Number(form.kuota) < 1) nextErrors.kuota = 'Kuota minimal 1.'
    if (!form.periode_mulai) nextErrors.periode_mulai = 'Periode mulai wajib diisi.'
    if (!form.periode_selesai) nextErrors.periode_selesai = 'Periode selesai wajib diisi.'
    if (
      form.periode_mulai &&
      form.periode_selesai &&
      form.periode_mulai > form.periode_selesai
    ) {
      nextErrors.periode_selesai = 'Periode selesai tidak boleh sebelum periode mulai.'
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    setSaving(true)
    try {
      await dosenService.createPengajuan({
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim(),
        program_studi: form.program_studi.trim(),
        kuota: Number(form.kuota),
        periode_mulai: form.periode_mulai,
        periode_selesai: form.periode_selesai,
      })
      toast.success('Pengajuan lowongan berhasil dikirim dan menunggu tinjauan admin.')
      setModalOpen(false)
      setStatus('')
      setPage(1)
      reload()
    } catch (err) {
      const parsed = extractFieldErrors(err)
      setErrors(parsed.errors)
      toast.error(parsed.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Pengajuan Lowongan"
        description="Ajukan lowongan asisten dosen baru. Pengajuan akan ditinjau admin sebelum dipublikasikan."
        breadcrumb={[{ label: 'Beranda', to: '/dosen' }, { label: 'Pengajuan Lowongan' }]}
        actions={
          <Button icon={Plus} onClick={() => setModalOpen(true)}>
            Ajukan Lowongan
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select
          label="Status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value)
            setPage(1)
          }}
          options={STATUS_OPTIONS}
          wrapperClassName="w-full sm:w-56"
        />
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <Card className="overflow-hidden">
            <TableWrapper>
              <Table minWidth="56rem">
                <THead>
                  <TR>
                    <TH>Lowongan</TH>
                    <TH>Periode</TH>
                    <TH>Kuota</TH>
                    <TH>Status</TH>
                    <TH>Diajukan</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => (
                    <TR key={item.id}>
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
                      <TD>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {item.kuota}
                        </span>
                      </TD>
                      <TD>
                        <PengajuanStatusBadge status={item.status} />
                        {item.status === 'ditolak' && item.alasan_penolakan && (
                          <p className="mt-1.5 max-w-[16rem] text-xs leading-relaxed text-red-600">
                            {item.alasan_penolakan}
                          </p>
                        )}
                        {item.status === 'disetujui' && item.lowongan && (
                          <p className="mt-1.5 text-xs text-slate-500">
                            Lowongan {item.lowongan.kode_lowongan}
                          </p>
                        )}
                      </TD>
                      <TD className="whitespace-nowrap text-xs text-slate-600">
                        {formatDate(item.created_at, { short: true })}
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
            title="Belum ada pengajuan"
            description={
              status
                ? 'Tidak ada pengajuan dengan status ini.'
                : 'Ajukan lowongan asisten dosen baru untuk mulai proses persetujuan admin.'
            }
            action={
              <Button icon={Plus} onClick={() => setModalOpen(true)}>
                Ajukan Lowongan
              </Button>
            }
          />
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Ajukan Lowongan Baru"
        description="Pengajuan akan ditinjau admin. Lowongan hanya tampil ke mahasiswa setelah disetujui."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Batal
            </Button>
            <Button icon={Send} onClick={submit} loading={saving}>
              Kirim Pengajuan
            </Button>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Input
            label="Judul Lowongan"
            value={form.judul}
            onChange={setField('judul')}
            error={errors.judul}
            placeholder="Asisten Dosen Mata Kuliah Struktur Data"
            maxLength={180}
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Program Studi"
              value={form.program_studi}
              onChange={setField('program_studi')}
              error={errors.program_studi}
              placeholder="Teknik Informatika"
              maxLength={100}
              required
            />
            <Input
              label="Kuota"
              type="number"
              min="1"
              max="100"
              value={form.kuota}
              onChange={setField('kuota')}
              error={errors.kuota}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Periode Mulai"
              type="date"
              value={form.periode_mulai}
              onChange={setField('periode_mulai')}
              error={errors.periode_mulai}
              required
            />
            <Input
              label="Periode Selesai"
              type="date"
              value={form.periode_selesai}
              onChange={setField('periode_selesai')}
              error={errors.periode_selesai}
              required
            />
          </div>
          <Textarea
            label="Deskripsi"
            value={form.deskripsi}
            onChange={setField('deskripsi')}
            error={errors.deskripsi}
            rows={5}
            placeholder="Jelaskan ruang lingkup pekerjaan, mata kuliah, dan tanggung jawab asisten dosen."
            required
          />
        </form>
      </Modal>
    </div>
  )
}
