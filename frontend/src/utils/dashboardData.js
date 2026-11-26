import { adminService } from '../services/adminService'
import { STATUS_META } from './format'

function localDayKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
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

/** Builds a real 28-day series from paginated /admin/pendaftaran data. */
export function dailyRegistrationTrend(rows, days = 28) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const buckets = Array.from({ length: days }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (days - 1 - index))
    return { date: localDayKey(date), value: 0 }
  })
  const lookup = new Map(buckets.map((bucket) => [bucket.date, bucket]))
  rows.forEach((row) => {
    const date = parseDate(row?.tanggal_daftar)
    if (!date) return
    const bucket = lookup.get(localDayKey(date))
    if (bucket) bucket.value += 1
  })
  return buckets
}

export async function fetchAllAdminPendaftaran() {
  const rows = []
  for (let page = 1; page <= 10; page += 1) {
    const res = await adminService.pendaftaran({ page, per_page: 100 })
    const data = res?.data || {}
    rows.push(...(data.items || []))
    if (!data.pagination?.has_next) break
  }
  return { data: rows }
}

export function statusComposition(distribution = []) {
  return distribution
    .map((item) => ({
      label: STATUS_META[item.status]?.label || item.label || item.status || 'Lainnya',
      value: Number(item.jumlah) || 0,
    }))
    .filter((item) => item.value > 0)
}

export function daysUntil(value) {
  const date = parseDate(value)
  if (!date) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(date)
  target.setHours(0, 0, 0, 0)
  return Math.round((target - today) / 86400000)
}

export function deadlineLabel(value) {
  const days = daysUntil(value)
  if (days === null) return null
  if (days < 0) return 'Periode sudah berakhir'
  if (days === 0) return 'Tutup hari ini'
  if (days === 1) return 'Tutup besok'
  return `${days} hari lagi`
}
