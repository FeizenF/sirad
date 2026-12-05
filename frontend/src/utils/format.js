export const STATUS_META = {
  menunggu_verifikasi: { label: 'Menunggu Verifikasi', tone: 'warning' },
  berkas_tidak_lengkap: { label: 'Berkas Tidak Lengkap', tone: 'danger' },
  lolos_administrasi: { label: 'Lolos Administrasi', tone: 'info' },
  dalam_proses_seleksi: { label: 'Dalam Proses Seleksi', tone: 'brand' },
  lulus: { label: 'Lulus', tone: 'success' },
  tidak_lulus: { label: 'Tidak Lulus', tone: 'danger' },
}

export const LOWONGAN_STATUS_META = {
  draft: { label: 'Draft', tone: 'neutral' },
  aktif: { label: 'Aktif', tone: 'success' },
  ditutup: { label: 'Ditutup', tone: 'danger' },
}

export const PENGAJUAN_STATUS_META = {
  diajukan: { label: 'Menunggu Tinjauan', tone: 'warning' },
  disetujui: { label: 'Disetujui', tone: 'success' },
  ditolak: { label: 'Ditolak', tone: 'danger' },
}

export const REKOMENDASI_META = {
  direkomendasikan: { label: 'Direkomendasikan', tone: 'success' },
  dipertimbangkan: { label: 'Dipertimbangkan', tone: 'warning' },
  tidak_direkomendasikan: { label: 'Tidak Direkomendasikan', tone: 'danger' },
}

export const SELEKSI_STATUS_META = {
  dijadwalkan: { label: 'Dijadwalkan', tone: 'brand' },
  selesai: { label: 'Selesai', tone: 'success' },
  dibatalkan: { label: 'Dibatalkan', tone: 'danger' },
}

export const ROLE_LABELS = {
  mahasiswa: 'Mahasiswa',
  dosen: 'Dosen',
  admin: 'Administrator',
}

export function cn(...values) {
  return values.filter(Boolean).join(' ')
}

function parseDate(value) {
  if (!value) return null
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)
    return new Date(year, month - 1, day)
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value, { withTime = false, short = false } = {}) {
  const date = parseDate(value)
  if (!date) return '-'
  const options = short
    ? { day: '2-digit', month: 'short', year: 'numeric' }
    : { day: 'numeric', month: 'long', year: 'numeric' }
  if (withTime) {
    options.hour = '2-digit'
    options.minute = '2-digit'
  }
  return new Intl.DateTimeFormat('id-ID', options).format(date)
}

export function formatDateTime(value) {
  return formatDate(value, { withTime: true })
}

export function formatRelative(value) {
  const date = parseDate(value)
  if (!date) return '-'
  const diff = Date.now() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'Baru saja'
  if (minutes < 60) return `${minutes} menit lalu`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} hari lalu`
  return formatDate(value, { short: true })
}

export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '0'
  return new Intl.NumberFormat('id-ID').format(Number(value))
}

export function formatScore(value) {
  if (value === null || value === undefined) return '-'
  return Number(value).toLocaleString('id-ID', { maximumFractionDigits: 2 })
}

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '-'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function toDateInput(value) {
  if (!value) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const date = parseDate(value)
  if (!date) return ''
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10)
}

export function toDateTimeInput(value) {
  const date = parseDate(value)
  if (!date) return ''
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16)
}

export function getApiError(error) {
  const response = error?.response
  if (!response) {
    return {
      message:
        error?.code === 'ECONNABORTED'
          ? 'Permintaan melebihi batas waktu. Silakan coba lagi.'
          : 'Tidak dapat terhubung ke server. Pastikan backend berjalan.',
      errors: {},
      status: 0,
    }
  }
  return {
    message: response.data?.message || 'Terjadi kesalahan. Silakan coba lagi.',
    errors: response.data?.errors || {},
    status: response.status,
  }
}

export function extractFieldErrors(error) {
  const parsed = getApiError(error)
  return { message: parsed.message, errors: parsed.errors || {} }
}

export function downloadCsv(filename, headers, rows) {
  const escape = (value) => {
    const text = value === null || value === undefined ? '' : String(value)
    return `"${text.replace(/"/g, '""')}"`
  }
  const content = [
    headers.map(escape).join(','),
    ...rows.map((row) => row.map(escape).join(',')),
  ].join('\r\n')
  const blob = new Blob([`\ufeff${content}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function statusMeta(status) {
  return STATUS_META[status] || { label: status || '-', tone: 'neutral' }
}
