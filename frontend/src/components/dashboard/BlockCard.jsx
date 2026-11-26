export default function BlockCard({ title, summary, action, className = '', children }) {
  return (
    <section className={`dash-card min-w-0 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="dash-heading">{title}</h2>
          {summary ? <p className="dash-text mt-1.5">{summary}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  )
}

export function EmptyLine({ children }) {
  return <p className="dash-text dash-divider mt-4 border-t pt-4">{children}</p>
}
