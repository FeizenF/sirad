import ChartFrame, { ChartEmpty } from './ChartFrame'
import { formatChartNumber } from './chartUtils'

export default function BarChart({
  title,
  summary,
  items = [],
  minItems = 2,
  emptyText = 'Belum cukup data untuk menampilkan perbandingan.',
  ariaLabel,
  action,
  className = '',
}) {
  const usable = items.filter((item) => Number.isFinite(Number(item.value)))
  const ready = usable.length >= minItems
  const max = Math.max(...usable.map((item) => Number(item.value)), 1)

  const label =
    ariaLabel ||
    `Diagram batang ${title?.toLowerCase() || 'data'}. ${usable
      .map((item) => `${item.label}: ${formatChartNumber(item.value)}`)
      .join(', ')}.`

  return (
    <ChartFrame
      title={title}
      summary={summary}
      action={action}
      className={className}
      table={
        ready ? (
          <table>
            <caption>{title}</caption>
            <thead>
              <tr>
                <th scope="col">Kategori</th>
                <th scope="col">Nilai</th>
              </tr>
            </thead>
            <tbody>
              {usable.map((item, index) => (
                <tr key={`${item.label}-${index}`}>
                  <th scope="row">{item.label}</th>
                  <td>{formatChartNumber(item.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null
      }
    >
      {!ready ? (
        <ChartEmpty text={emptyText} />
      ) : (
        <div className="bar-layout" role="img" aria-label={label}>
          {usable.map((item, index) => {
            const value = Number(item.value)
            const width = Math.max((value / max) * 100, 2)
            return (
              <div className="bar-row" key={`${item.label}-${index}`}>
                <div className="bar-head">
                  <span className="bar-label">{item.label}</span>
                  <span className="bar-value">{formatChartNumber(value)}</span>
                </div>
                <div className="bar-track">
                  <div
                    className={`bar-fill chart-draw bar-series-${(index % 4) + 1}`}
                    style={{ width: `${width}%` }}
                  />
                </div>
                {item.hint ? <p className="bar-hint">{item.hint}</p> : null}
              </div>
            )
          })}
        </div>
      )}
    </ChartFrame>
  )
}
