import {
  LOWONGAN_STATUS_META,
  REKOMENDASI_META,
  SELEKSI_STATUS_META,
  cn,
  statusMeta,
} from '../../utils/format'

const TONES = {
  neutral: 'bg-slate-100 text-slate-600 ring-slate-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
  info: 'bg-sky-50 text-sky-700 ring-sky-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-700 ring-amber-200',
  danger: 'bg-red-50 text-red-700 ring-red-200',
  purple: 'bg-violet-50 text-violet-700 ring-violet-200',
}

const DOT_TONES = {
  neutral: 'bg-slate-400',
  brand: 'bg-brand-500',
  info: 'bg-sky-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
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
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        TONES[tone] || TONES.neutral,
        className,
      )}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-full', DOT_TONES[tone] || DOT_TONES.neutral)}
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
