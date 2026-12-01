import { TAHAPAN } from '../data/recruitment'
import { cn } from '../utils/format'

const POSITIONS = [
  { x: 84, y: 470 },
  { x: 150, y: 408 },
  { x: 216, y: 348 },
  { x: 286, y: 290 },
  { x: 356, y: 232 },
  { x: 430, y: 172 },
]

const STAGES = TAHAPAN.map((stage, index) => ({ ...stage, ...POSITIONS[index] }))

const GRID_LINES = Array.from({ length: 10 }, (_, index) => index)

const CURVES = [
  {
    d: 'M 20 540 C 90 510 116 462 150 408 S 190 370 216 348 S 262 312 286 290 S 330 254 356 232 S 402 194 430 172 S 486 134 522 108',
    delay: '0s',
  },
  {
    d: 'M 6 500 C 78 476 104 430 138 384 S 196 322 238 290 S 310 238 356 202 S 448 142 500 106',
    delay: '-4.5s',
  },
  {
    d: 'M 48 560 C 128 532 156 484 196 440 S 268 374 316 334 S 392 276 442 232 S 520 176 552 148',
    delay: '-9s',
  },
  {
    d: 'M 34 436 C 102 428 138 388 182 348 S 252 292 302 254 S 376 202 422 168 S 494 116 530 92',
    delay: '-2s',
  },
]

const DOTS = [
  [112, 486],
  [186, 378],
  [252, 320],
  [322, 264],
  [394, 204],
  [472, 142],
]

export default function HeroProcessMap({ variant = 'hero', className = '' }) {
  const auth = variant === 'auth'

  return (
    <div className={cn('relative', className)} aria-hidden={auth ? 'true' : undefined}>
      {!auth && (
        <div
          data-hero-panel
          className="hero-float-panel absolute left-0 top-2 z-10 hidden w-48 border border-white/10 bg-[#0b2147]/85 p-3.5 backdrop-blur-sm sm:block"
        >
          <p className="eyebrow-mono text-[10px] text-[#93c5fd]/85">Alur seleksi</p>
          <p className="mt-1 text-sm font-medium text-white">Enam tahap terhubung</p>
          <div className="mt-2.5">
            <span className="text-[11px] text-white/65">Publikasi sampai pengumuman</span>
          </div>
          <div className="mt-3 h-px w-full bg-white/10" aria-hidden="true">
            <div className="h-px w-1/6 bg-[#93c5fd]" />
          </div>
        </div>
      )}

      <svg
        viewBox="0 0 560 560"
        role={auth ? undefined : 'img'}
        aria-label={
          auth
            ? undefined
            : 'Enam tahap rekrutmen asisten dosen: publikasi, pendaftaran, verifikasi, penjadwalan, penilaian, dan pengumuman.'
        }
        aria-hidden={auth ? 'true' : undefined}
        className="h-auto w-full"
      >
        <defs>
          <clipPath id={auth ? 'auth-map-grid-clip' : 'hero-map-grid-clip'}>
            <rect x="18" y="24" width="524" height="512" />
          </clipPath>
          <linearGradient id={auth ? 'auth-map-stroke' : 'hero-map-stroke'} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.04" />
            <stop offset="55%" stopColor="#60a5fa" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        <rect
          x="44"
          y="14"
          width="486"
          height="520"
          transform="rotate(-7 287 274)"
          fill="none"
          stroke="rgba(147,197,253,0.14)"
          strokeWidth="1"
        />

        <g clipPath={`url(#${auth ? 'auth-map-grid-clip' : 'hero-map-grid-clip'})`} aria-hidden="true">
          <rect
            x="18"
            y="24"
            width="524"
            height="512"
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="1"
          />
          {GRID_LINES.map((line) => (
            <line
              key={`v-${line}`}
              x1={18 + line * 52}
              y1="24"
              x2={18 + line * 52}
              y2="536"
              stroke="rgba(255,255,255,0.055)"
              strokeWidth="1"
            />
          ))}
          {GRID_LINES.map((line) => (
            <line
              key={`h-${line}`}
              x1="18"
              y1={24 + line * 51}
              x2="542"
              y2={24 + line * 51}
              stroke="rgba(255,255,255,0.055)"
              strokeWidth="1"
            />
          ))}
        </g>

        <g fill="none" strokeLinecap="round" aria-hidden="true">
          {CURVES.map((curve, index) => (
            <path
              key={`base-${index}`}
              d={curve.d}
              className="hero-map-base"
              stroke="rgba(255,255,255,0.10)"
              strokeWidth="1"
            />
          ))}
          {CURVES.map((curve, index) => (
            <path
              key={`dash-${index}`}
              d={curve.d}
              pathLength="1"
              stroke={`url(#${auth ? 'auth-map-stroke' : 'hero-map-stroke'})`}
              strokeWidth="1.25"
              className="hero-map-path"
              style={{ animationDelay: curve.delay }}
            />
          ))}
        </g>

        <g fill="#93c5fd" aria-hidden="true">
          {DOTS.map(([cx, cy], index) => (
            <circle key={`dot-${index}`} cx={cx} cy={cy} r="1.8" opacity="0.45" />
          ))}
        </g>

        <g>
          {STAGES.map((stage, index) => (
            <g
              key={stage.number}
              className={index === STAGES.length - 1 ? 'hero-map-stage-last' : undefined}
            >
              <circle
                className="hero-map-node-ring"
                cx={stage.x}
                cy={stage.y}
                r="15"
                fill="rgba(7,26,56,0.6)"
                stroke="rgba(147,197,253,0.24)"
                strokeWidth="1"
              />
              <circle
                className="hero-node-pulse hero-map-node-pulse"
                cx={stage.x}
                cy={stage.y}
                r="10"
                fill="none"
                stroke="rgba(147,197,253,0.6)"
                strokeWidth="1"
                style={{ animationDelay: `${index * 0.45}s` }}
              />
              <circle
                className="hero-map-node-dot"
                cx={stage.x}
                cy={stage.y}
                r="4.2"
                fill="#93c5fd"
              />
              <line
                x1={stage.x + 11}
                y1={stage.y}
                x2={stage.x + 22}
                y2={stage.y}
                stroke="rgba(248,251,255,0.26)"
                strokeWidth="1"
              />
              <text x={stage.x + 28} y={stage.y - 14} className="hero-map-index">
                {stage.number}
              </text>
              <text
                x={stage.labelX ?? stage.x + 28}
                y={stage.y + 26}
                textAnchor={stage.labelAnchor ?? 'start'}
                className="hero-map-label"
              >
                {stage.label}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}
