const STAGES = [
  { index: '01', label: 'Publikasi', x: 84, y: 470 },
  { index: '02', label: 'Pendaftaran', x: 150, y: 408 },
  { index: '03', label: 'Verifikasi', x: 216, y: 348 },
  { index: '04', label: 'Penjadwalan', x: 286, y: 290 },
  { index: '05', label: 'Penilaian', x: 356, y: 232 },
  { index: '06', label: 'Pengumuman', x: 430, y: 172 },
]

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

export default function HeroProcessMap() {
  return (
    <div className="relative">
      <div
        data-hero-panel
        className="hero-float-panel absolute left-0 top-2 z-10 hidden w-48 border border-white/10 bg-[#171a14]/85 p-3.5 backdrop-blur-sm sm:block"
      >
        <p className="eyebrow-mono text-[10px] text-[#e4c47a]/80">Alur seleksi</p>
        <p className="mt-1 text-sm font-medium text-white">Enam tahap terhubung</p>
        <div className="mt-2.5 flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-[#a9b8a1]" aria-hidden="true" />
          <span className="text-[11px] text-white/65">Publikasi sampai pengumuman</span>
        </div>
        <div className="mt-3 h-px w-full bg-white/10" aria-hidden="true">
          <div className="h-px w-1/6 bg-[#e4c47a]" />
        </div>
      </div>

      <svg
        viewBox="0 0 560 560"
        role="img"
        aria-label="Enam tahap rekrutmen asisten dosen: publikasi, pendaftaran, verifikasi, penjadwalan, penilaian, dan pengumuman."
        className="h-auto w-full"
      >
        <defs>
          <clipPath id="hero-map-grid-clip">
            <rect x="18" y="24" width="524" height="512" />
          </clipPath>
          <linearGradient id="hero-map-stroke" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#e4c47a" stopOpacity="0.04" />
            <stop offset="55%" stopColor="#e4c47a" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#e4c47a" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        <rect
          x="44"
          y="14"
          width="486"
          height="520"
          transform="rotate(-7 287 274)"
          fill="none"
          stroke="rgba(228,196,122,0.10)"
          strokeWidth="1"
        />

        <g clipPath="url(#hero-map-grid-clip)" aria-hidden="true">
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
              stroke="url(#hero-map-stroke)"
              strokeWidth="1.25"
              className="hero-map-path"
              style={{ animationDelay: curve.delay }}
            />
          ))}
        </g>

        <g fill="#e4c47a" aria-hidden="true">
          {DOTS.map(([cx, cy], index) => (
            <circle key={`dot-${index}`} cx={cx} cy={cy} r="1.8" opacity="0.45" />
          ))}
        </g>

        <g>
          {STAGES.map((stage, index) => (
            <g key={stage.index}>
              <circle
                className="hero-map-node-ring"
                cx={stage.x}
                cy={stage.y}
                r="15"
                fill="rgba(17,19,15,0.55)"
                stroke="rgba(228,196,122,0.18)"
                strokeWidth="1"
              />
              <circle
                className="hero-map-node-pulse hero-node-pulse"
                cx={stage.x}
                cy={stage.y}
                r="10"
                fill="none"
                stroke="rgba(228,196,122,0.5)"
                strokeWidth="1"
                style={{ animationDelay: `${index * 0.45}s` }}
              />
              <circle
                className="hero-map-node-dot"
                cx={stage.x}
                cy={stage.y}
                r="4.2"
                fill="#e4c47a"
              />
              <line
                x1={stage.x + 11}
                y1={stage.y}
                x2={stage.x + 22}
                y2={stage.y}
                stroke="rgba(244,242,234,0.22)"
                strokeWidth="1"
              />
              <text x={stage.x + 28} y={stage.y - 2} className="hero-map-index">
                {stage.index}
              </text>
              <text x={stage.x + 28} y={stage.y + 11} className="hero-map-label">
                {stage.label}
              </text>
            </g>
          ))}
        </g>
      </svg>

      <ul
        className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-white/10 pt-4 sm:hidden"
        aria-hidden="true"
      >
        {STAGES.map((stage) => (
          <li key={stage.index} className="flex items-center gap-2 text-xs text-white/65">
            <span className="font-mono text-[10px] text-[#e4c47a]">{stage.index}</span>
            {stage.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
