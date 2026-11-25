import { cn } from '../../utils/format'

const COLUMNS = {
  3: 'lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]',
  4: 'lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]',
  5: 'lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]',
}

/**
 * Consistent filter/search surface for list pages.
 * `columns` is the number of grid cells rendered as children (fields + actions).
 */
export default function FilterBar({
  columns = 3,
  onSubmit,
  className,
  children,
  ...props
}) {
  return (
    <form
      onSubmit={onSubmit}
      className={cn(
        'surface mb-6 grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:items-end',
        COLUMNS[columns] || COLUMNS[3],
        className,
      )}
      {...props}
    >
      {children}
    </form>
  )
}
