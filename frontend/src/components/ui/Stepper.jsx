import { Check } from 'lucide-react'
import { cn } from '../../utils/format'

const DEFAULT_STEPS = [
  'Pendaftaran',
  'Verifikasi administrasi',
  'Seleksi berkas',
  'Wawancara',
  'Penilaian dosen',
  'Pengumuman',
]

export default function Stepper({ steps = DEFAULT_STEPS, current = 0, className = '' }) {
  return (
    <ol className={cn('stepper', className)} aria-label="Progres seleksi">
      {steps.map((step, index) => {
        const done = index < current
        const active = index === current
        return (
          <li
            key={step}
            className={cn(
              'stepper-item',
              done && 'stepper-item-done',
              active && 'stepper-item-active'
            )}
            aria-current={active ? 'step' : undefined}
          >
            <span className="stepper-marker" aria-hidden="true">
              {done ? <Check size={12} strokeWidth={3} /> : String(index + 1).padStart(2, '0')}
            </span>
            <span className="stepper-label">
              <span className="block text-2xs uppercase tracking-wider text-slate-400">
                Tahap {String(index + 1).padStart(2, '0')}
              </span>
              <span className="font-medium leading-snug">{step}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
