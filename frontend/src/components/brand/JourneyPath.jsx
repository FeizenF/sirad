const HERO_PATHS = [
  {
    d: 'M-120 700 C 240 620 470 780 820 560 S 1220 300 1560 380',
    stroke: 'rgba(147,197,253,0.14)',
  },
  {
    d: 'M-80 250 C 300 170 560 350 900 220 S 1280 80 1560 160',
    stroke: 'rgba(255,255,255,0.05)',
  },
]

const COMPACT_PATHS = [
  {
    d: 'M-18 94 C 44 82 92 106 158 76 S 248 36 330 48',
    stroke: 'rgb(147 197 253 / 0.34)',
  },
  {
    d: 'M-10 38 C 52 28 104 52 172 34 S 258 14 330 22',
    stroke: 'rgb(255 255 255 / 0.14)',
  },
]

const COMPACT_STAGES = [
  [6, 91],
  [72, 82],
  [138, 74],
  [204, 56],
  [270, 36],
  [326, 47],
]

export default function JourneyPath({ compact = false, className = '' }) {
  if (compact) {
    return (
      <svg
        className={className}
        viewBox="0 0 330 120"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        aria-hidden="true"
      >
        {COMPACT_PATHS.map((path) => (
          <path key={path.d} d={path.d} stroke={path.stroke} strokeWidth="1" />
        ))}
        {COMPACT_STAGES.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.5" fill="rgb(191 219 254 / 0.55)" />
        ))}
      </svg>
    )
  }

  return (
    <svg
      className={className}
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {HERO_PATHS.map((path) => (
        <path key={path.d} d={path.d} stroke={path.stroke} strokeWidth="1" />
      ))}
    </svg>
  )
}
