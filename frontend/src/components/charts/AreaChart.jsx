import { useId, useState } from 'react'
import ChartFrame, { ChartEmpty } from './ChartFrame'
import { formatChartNumber, monotonePath, scalePoints } from './chartUtils'

const WIDTH = 560
const HEIGHT = 200
const PADDING = { top: 14, right: 16, bottom: 28, left: 16 }

function formatPointDate(value) {
  if (!value) return ''
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(date)
}

export default function AreaChart({
  title,
  summary,
  points = [],
  minPoints = 5,
  emptyText,
  ariaLabel,
  action,
  className = '',
}) {
  const gradientId = useId().replace(/:/g, '')
  const [active, setActive] = useState(null)
  const usable = points.filter((point) => Number.isFinite(Number(point.value)))
  const ready = usable.length >= minPoints
  const scaled = ready ? scalePoints(usable.map((point) => Number(point.value)), WIDTH, HEIGHT, PADDING) : []
  const line = monotonePath(scaled)
  const area = scaled.length ? `${line} L ${scaled[scaled.length - 1].x} ${HEIGHT - PADDING.bottom + 4} L ${scaled[0].x} ${HEIGHT - PADDING.bottom + 4} Z` : ''
  const activeIndex = active === null && scaled.length ? scaled.length - 1 : active
  const activePoint = activeIndex !== null && activeIndex !== undefined ? scaled[activeIndex] : null
  const guides = [0.25, 0.5, 0.75].map((ratio) => PADDING.top + (HEIGHT - PADDING.top - PADDING.bottom) * ratio)

  const pickFromPointer = (event) => {
    if (!scaled.length) return
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = (event.clientX - rect.left) / rect.width
    const x = ratio * WIDTH
    let nearest = 0
    scaled.forEach((point, index) => {
      if (Math.abs(point.x - x) < Math.abs(scaled[nearest].x - x)) nearest = index
    })
    setActive(nearest)
  }

  const handleKeyDown = (event) => {
    if (!scaled.length) return
    const current = activeIndex ?? scaled.length - 1
    let next = current
    if (event.key === 'ArrowLeft') next = Math.max(0, current - 1)
    else if (event.key === 'ArrowRight') next = Math.min(scaled.length - 1, current + 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = scaled.length - 1
    else return
    event.preventDefault()
    setActive(next)
  }

  const label =
    ariaLabel ||
    `Grafik tren ${title?.toLowerCase() || 'data'}. ${usable.length} titik data. ${summary || ''}`.trim()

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
                <th scope="col">Tanggal</th>
                <th scope="col">Nilai</th>
              </tr>
            </thead>
            <tbody>
              {usable.map((point, index) => (
                <tr key={`${point.date}-${index}`}>
                  <th scope="row">{formatPointDate(point.date)}</th>
                  <td>{formatChartNumber(point.value)}</td>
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
        <div
          className="chart-interactive"
          tabIndex={0}
          role="group"
          aria-label={`Gunakan tombol panah untuk melihat titik data ${title || 'grafik'}`}
          onKeyDown={handleKeyDown}
          onMouseMove={pickFromPointer}
          onMouseLeave={() => setActive(null)}
          onClick={pickFromPointer}
        >
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="chart-svg"
            role="img"
            aria-label={label}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={`area-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.32" />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {guides.map((y, index) => (
              <line
                key={`guide-${index}`}
                x1={PADDING.left}
                y1={y}
                x2={WIDTH - PADDING.right}
                y2={y}
                className="chart-guide"
              />
            ))}
            <path d={area} fill={`url(#area-${gradientId})`} aria-hidden="true" />
            <path d={line} className="chart-line chart-draw" aria-hidden="true" />
            {scaled.map((point, index) => (
              <circle
                key={`point-${index}`}
                cx={point.x}
                cy={point.y}
                r={index === activeIndex ? 5 : 2.6}
                className={index === activeIndex ? 'chart-point chart-point-active' : 'chart-point'}
                aria-hidden="true"
              />
            ))}
            {activePoint ? (
              <g aria-hidden="true">
                <line
                  x1={activePoint.x}
                  y1={PADDING.top}
                  x2={activePoint.x}
                  y2={HEIGHT - PADDING.bottom + 4}
                  className="chart-crosshair"
                />
              </g>
            ) : null}
          </svg>
          {activePoint ? (
            <div
              className="chart-tooltip"
              style={{
                left: `${(activePoint.x / WIDTH) * 100}%`,
                top: `${(activePoint.y / HEIGHT) * 100}%`,
              }}
              aria-hidden="true"
            >
              <strong>{formatChartNumber(usable[activeIndex].value)}</strong>
              <span>{formatPointDate(usable[activeIndex].date)}</span>
            </div>
          ) : null}
          <span className="sr-only" aria-live="polite">
            {activePoint
              ? `${formatPointDate(usable[activeIndex].date)}: ${formatChartNumber(usable[activeIndex].value)}`
              : ''}
          </span>
        </div>
      )}
    </ChartFrame>
  )
}
