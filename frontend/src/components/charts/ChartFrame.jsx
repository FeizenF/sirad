export function ChartEmpty({ text = 'Belum cukup data untuk menampilkan grafik ini.' }) {
  return (
    <div className="chart-empty" role="status">
      <span className="chart-empty-mark" aria-hidden="true" />
      <p>{text}</p>
    </div>
  )
}

export default function ChartFrame({ title, summary, action, children, table, className = '' }) {
  return (
    <section className={`chart-card ${className}`}>
      <div className="chart-card-head">
        <div className="min-w-0">
          <h3 className="chart-title">{title}</h3>
          <p className="chart-summary">{summary}</p>
        </div>
        {action ? <div className="chart-action">{action}</div> : null}
      </div>
      {children}
      {table ? <div className="sr-only">{table}</div> : null}
    </section>
  )
}
