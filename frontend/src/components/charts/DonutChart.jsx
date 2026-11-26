import ChartFrame, { ChartEmpty } from './ChartFrame'
import { formatChartNumber } from './chartUtils'

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function DonutChart({
  title,
  summary,
  segments = [],
  minSegments = 2,
  emptyText = 'Belum cukup data untuk menampilkan komposisi.',
  ariaLabel,
  action,
  className = '',
}) {
  const usable = segments.filter((segment) => Number(segment.value) > 0)
  const ready = usable.length >= minSegments
  const total = usable.reduce((sum, segment) => sum + Number(segment.value), 0)
  let offset = 0
  const arcs = usable.map((segment, index) => {
    const length = (Number(segment.value) / total) * CIRCUMFERENCE
    const arc = { ...segment, index, length, offset }
    offset += length
    return arc
  })

  const label =
    ariaLabel ||
    `Diagram ${title?.toLowerCase() || 'komposisi'}. Total ${formatChartNumber(total)}. ${usable
      .map((segment) => `${segment.label}: ${formatChartNumber(segment.value)}`)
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
                <th scope="col">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {usable.map((segment, index) => (
                <tr key={`${segment.label}-${index}`}>
                  <th scope="row">{segment.label}</th>
                  <td>{formatChartNumber(segment.value)}</td>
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
        <div className="donut-layout">
          <div className="donut-figure">
            <svg viewBox="0 0 140 140" className="donut-svg" role="img" aria-label={label}>
              <circle cx="70" cy="70" r={RADIUS} className="donut-track" />
              {arcs.map((arc) => (
                <circle
                  key={`arc-${arc.index}`}
                  cx="70"
                  cy="70"
                  r={RADIUS}
                  className={`donut-segment chart-draw donut-series-${(arc.index % 4) + 1}`}
                  strokeDasharray={`${Math.max(arc.length - 2, 0)} ${CIRCUMFERENCE - Math.max(arc.length - 2, 0)}`}
                  strokeDashoffset={-arc.offset}
                  transform="rotate(-90 70 70)"
                />
              ))}
              <text x="70" y="66" className="donut-total" textAnchor="middle">
                {formatChartNumber(total)}
              </text>
              <text x="70" y="84" className="donut-caption" textAnchor="middle">
                total
              </text>
            </svg>
          </div>
          <ul className="donut-legend">
            {usable.map((segment, index) => (
              <li key={`${segment.label}-${index}`} className="donut-legend-item">
                <span className={`donut-swatch donut-series-${(index % 4) + 1}`} aria-hidden="true" />
                <span className="donut-legend-label">{segment.label}</span>
                <span className="donut-legend-value">{formatChartNumber(segment.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ChartFrame>
  )
}
