import { cn } from '../../utils/format'

export function TableWrapper({ className, children }) {
  return (
    <div className={cn('scrollbar-thin w-full overflow-x-auto', className)}>
      {children}
    </div>
  )
}

export function Table({ className, minWidth = '48rem', children }) {
  return (
    <table className={cn('table-base', className)} style={{ minWidth }}>
      {children}
    </table>
  )
}

export function THead({ children }) {
  return <thead className="table-head">{children}</thead>
}

export function TBody({ children }) {
  return <tbody>{children}</tbody>
}

export function TR({ className, children, ...props }) {
  return (
    <tr className={cn('table-row', className)} {...props}>
      {children}
    </tr>
  )
}

export function TH({ className, children, ...props }) {
  return (
    <th className={className} {...props}>
      {children}
    </th>
  )
}

export function TD({ className, children, ...props }) {
  return (
    <td className={cn('text-slate-600', className)} {...props}>
      {children}
    </td>
  )
}
