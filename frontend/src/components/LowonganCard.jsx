import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, GraduationCap, Users } from 'lucide-react'
import { LowonganStatusBadge } from './ui/Badge'
import { formatDate } from '../utils/format'

/** Compact vacancy entry. Uses a top rule instead of a stacked card surface. */
export default function LowonganCard({ lowongan, to, footer }) {
  return (
    <article className="group flex h-full flex-col border-t-2 border-slate-200 bg-white px-5 pb-5 pt-4 transition-colors hover:border-brand-600">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <GraduationCap className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
          {lowongan.program_studi}
        </span>
        <LowonganStatusBadge status={lowongan.status} />
      </div>
      <h3 className="mt-4 line-clamp-2 text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-brand-700">
        {lowongan.judul}
      </h3>
      <p className="mt-1 font-mono text-2xs uppercase tracking-wide text-slate-500">
        {lowongan.kode_lowongan}
      </p>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
        {lowongan.deskripsi}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-200 pt-4 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {formatDate(lowongan.periode_selesai, { short: true })}
        </span>
        <span className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {lowongan.kuota} kuota
        </span>
      </div>
      {footer ? (
        <div className="mt-4">{footer}</div>
      ) : (
        <Link
          to={to || `/lowongan/${lowongan.id}`}
          className="mt-3 inline-flex min-h-8 items-center gap-1.5 text-sm font-medium text-brand-600 transition-all group-hover:gap-2.5"
        >
          Lihat detail
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </article>
  )
}
