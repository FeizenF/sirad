import { cn, initials } from '../../utils/format'

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
}

const TONES = {
  brand: 'bg-brand-100 text-brand-700',
  navy: 'bg-navy-100 text-navy-800',
  emerald: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  violet: 'bg-violet-100 text-violet-700',
}

export default function Avatar({
  name = '',
  size = 'md',
  tone = 'brand',
  className,
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold',
        SIZES[size] || SIZES.md,
        TONES[tone] || TONES.brand,
        className,
      )}
      aria-hidden="true"
    >
      {initials(name) || '?'}
    </span>
  )
}
