import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, GraduationCap, Users } from 'lucide-react'
import { Card } from './ui/Card'
import { LowonganStatusBadge } from './ui/Badge'
import { formatDate } from '../utils/format'

export default function LowonganCard({ lowongan, to, footer }) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card">
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-700">
            <GraduationCap className="h-3.5 w-3.5" />
            {lowongan.program_studi}
          </span>
          <LowonganStatusBadge status={lowongan.status} />
        </div>
        <h3 className="mt-4 line-clamp-2 text-base font-bold leading-snug text-slate-900 transition group-hover:text-brand-700">
          {lowongan.judul}
        </h3>
        <p className="mt-1 text-xs font-medium text-slate-400">
          {lowongan.kode_lowongan}
        </p>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-500">
          {lowongan.deskripsi}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 text-xs">
          <span className="flex items-center gap-1.5 text-slate-500">
            <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
            {formatDate(lowongan.periode_selesai, { short: true })}
          </span>
          <span className="flex items-center gap-1.5 text-slate-500">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            {lowongan.kuota} kuota
          </span>
        </div>
        {footer ? (
          <div className="mt-4">{footer}</div>
        ) : (
          <Link
            to={to || `/lowongan/${lowongan.id}`}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition group-hover:gap-2.5"
          >
            Lihat detail
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </Card>
  )
}
