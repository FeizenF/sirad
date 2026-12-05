import {
  LOWONGAN_STATUS_META,
  PENGAJUAN_STATUS_META,
  REKOMENDASI_META,
  SELEKSI_STATUS_META,
  cn,
  statusMeta,
} from '../../utils/format'

const TONES = {
  neutral: 'border-slate-200 bg-slate-50 text-slate-600',
  brand: 'border-brand-200 bg-brand-50 text-brand-700',
  info: 'border-sky-200 bg-sky-50 text-sky-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  warning: 'border-amber-200 bg-amber-50 text-amber-700',
  danger: 'border-red-200 bg-red-50 text-red-700',
  purple: 'border-violet-200 bg-violet-50 text-violet-700',
}

const DOT_TONES = {
  neutral: 'bg-slate-400',
  brand: 'bg-brand-600',
  info: 'bg-sky-500',
  success: 'bg-emerald-600',
  warning: 'bg-amber-500',
  danger: 'bg-red-600',
  purple: 'bg-violet-500',
}

export default function Badge({
  tone = 'neutral',
  dot = false,
  className,
  children,
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded border px-2 py-0.5 text-xs font-medium',
        TONES[tone] || TONES.neutral,
        className,
      )}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', DOT_TONES[tone] || DOT_TONES.neutral)}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  )
}

export function StatusBadge({ status, dot = true }) {
  const meta = statusMeta(status)
  return (
    <Badge tone={meta.tone} dot={dot}>
      {meta.label}
    </Badge>
  )
}

export function LowonganStatusBadge({ status }) {
  const meta = LOWONGAN_STATUS_META[status] || {
    label: status || '-',
    tone: 'neutral',
  }
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  )
}

export function PengajuanStatusBadge({ status }) {
  const meta = PENGAJUAN_STATUS_META[status] || {
    label: status || '-',
    tone: 'neutral',
  }
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  )
}

export function RekomendasiBadge({ value }) {
  const meta = REKOMENDASI_META[value] || {
    label: value || '-',
    tone: 'neutral',
  }
  return <Badge tone={meta.tone}>{meta.label}</Badge>
}

export function SeleksiStatusBadge({ status }) {
  const meta = SELEKSI_STATUS_META[status] || {
    label: status || '-',
    tone: 'neutral',
  }
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  )
}
