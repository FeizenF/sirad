export function scalePoints(values, width, height, padding = { top: 12, right: 12, bottom: 24, left: 12 }) {
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const range = max - min || 1
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom
  const step = values.length > 1 ? innerWidth / (values.length - 1) : 0

  return values.map((value, index) => ({
    x: padding.left + step * index,
    y: padding.top + innerHeight * (1 - (value - min) / range),
    value,
  }))
}

function monotoneTangents(points) {
  const count = points.length
  if (count < 2) return [0]
  const secants = []
  for (let index = 0; index < count - 1; index += 1) {
    secants.push((points[index + 1].y - points[index].y) / (points[index + 1].x - points[index].x))
  }
  const tangents = [secants[0]]
  for (let index = 1; index < count - 1; index += 1) {
    const before = secants[index - 1]
    const after = secants[index]
    tangents.push(before * after <= 0 ? 0 : (2 * before * after) / (before + after))
  }
  tangents.push(secants[count - 2])
  return tangents.map((slope, index) => {
    if (index === 0) return slope
    if (index === count - 1) return slope
    const cap = 3 * Math.min(Math.abs(secants[index - 1]), Math.abs(secants[index]))
    return Math.max(-cap, Math.min(cap, slope))
  })
}

export function monotonePath(points) {
  if (!points.length) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`
  const tangents = monotoneTangents(points)
  let path = `M ${points[0].x} ${points[0].y}`
  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index]
    const next = points[index + 1]
    const dx = (next.x - current.x) / 3
    path += ` C ${current.x + dx} ${current.y + tangents[index] * dx}, ${next.x - dx} ${next.y - tangents[index + 1] * dx}, ${next.x} ${next.y}`
  }
  return path
}

export function formatChartNumber(value) {
  return new Intl.NumberFormat('id-ID').format(Number(value) || 0)
}
