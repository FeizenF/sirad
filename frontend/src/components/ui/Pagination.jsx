import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../utils/format'

function pageWindow(page, pages) {
  if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1)
  if (page <= 3) return [1, 2, 3, 4, '...', pages]
  if (page >= pages - 2) return [1, '...', pages - 3, pages - 2, pages - 1, pages]
  return [1, '...', page - 1, page, page + 1, '...', pages]
}

export default function Pagination({ page = 1, pages = 1, total, perPage, onChange }) {
  if (!pages || pages <= 1) {
    return total ? (
      <p className="px-1 py-3 text-xs text-slate-500">
        Menampilkan {total} data
        {perPage ? ` (${perPage} per halaman)` : ''}
      </p>
    ) : null
  }

  return (
    <div className="flex flex-col items-center justify-between gap-3 px-1 py-4 sm:flex-row">
      <p className="text-xs text-slate-500">
        Halaman <span className="font-semibold text-slate-700">{page}</span> dari{' '}
        <span className="font-semibold text-slate-700">{pages}</span>
        {total ? ` • ${total} data` : ''}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-1">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8"
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pageWindow(page, pages).map((item, index) =>
          item === '...' ? (
            <span key={`ellipsis-${index}`} className="px-1 text-xs text-slate-400">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              className={cn(
                'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-xs font-semibold transition sm:h-8 sm:min-w-8',
                item === page
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
              )}
              aria-current={item === page ? 'page' : undefined}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= pages}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8"
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
