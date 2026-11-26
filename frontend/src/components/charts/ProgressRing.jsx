import ChartFrame from './ChartFrame'
import { formatChartNumber } from './chartUtils'

const RADIUS = 48
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function ProgressRing({
  title,
  summary,
  value = 0,
  total = 0,
  ariaLabel,
  action,
  className = '',
  children,
}) {
  const safeTotal = Math.max(Number(total) || 0, 0)
  const safeValue = Math.max(0, Math.min(Number(value) || 0, safeTotal || Number(value) || 0))
  const ratio = safeTotal > 0 ? safeValue / safeTotal : 0
  const label =
    ariaLabel ||
    `${title || 'Progres'}: ${formatChartNumber(safeValue)} dari ${formatChartNumber(safeTotal)}.`

  return (
    <ChartFrame
      title={title}
      summary={summary}
      action={action}
      className={className}
      table={
        <table>
          <caption>{title}</caption>
          <tbody>
            <tr>
              <th scope="row">Selesai</th>
              <td>{formatChartNumber(safeValue)}</td>
            </tr>
            <tr>
              <th scope="row">Total</th>
              <td>{formatChartNumber(safeTotal)}</td>
            </tr>
          </tbody>
        </table>
      }
    >
      <div className="ring-layout">
        <svg viewBox="0 0 120 120" className="ring-svg" role="img" aria-label={label}>
          <circle cx="60" cy="60" r={RADIUS} className="ring-track" />
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            className="ring-progress chart-draw"
            strokeDasharray={`${CIRCUMFERENCE * ratio} ${CIRCUMFERENCE * (1 - ratio)}`}
            transform="rotate(-90 60 60)"
          />
          <text x="60" y="57" className="ring-value" textAnchor="middle">
            {Math.round(ratio * 100)}%
          </text>
          <text x="60" y="76" className="ring-caption" textAnchor="middle">
            {formatChartNumber(safeValue)} dari {formatChartNumber(safeTotal)}
          </text>
        </svg>
        {children ? <div className="ring-note">{children}</div> : null}
      </div>
    </ChartFrame>
  )
}
