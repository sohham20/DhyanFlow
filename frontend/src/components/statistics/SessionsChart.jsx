import { useState } from 'react'
import { formatDuration } from '../../utils/focusAnalytics'

const VIEW_OPTIONS = [
  { id: 'daily', label: 'Daily', hint: 'Current week (Mon–Sun)' },
  { id: 'weekly', label: 'Weekly', hint: 'Weeks of this month' },
  { id: 'monthly', label: 'Monthly', hint: 'Last 6 months' },
]

/**
 * Responsive SVG area & line chart tracking completed focus sessions over time,
 * with a clean Daily / Weekly / Monthly view switcher.
 */
export function SessionsChart({ sessionsOverTime }) {
  const [range, setRange] = useState('daily')
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const [pinnedIndex, setPinnedIndex] = useState(null)
  const activeIndex = hoveredIndex ?? pinnedIndex

  const series = sessionsOverTime[range] ?? []
  const currentOption =
    VIEW_OPTIONS.find((opt) => opt.id === range) ?? VIEW_OPTIONS[0]

  const maxCount = series.reduce(
    (max, item) => Math.max(max, item.sessionCount),
    0
  )
  const hasData = maxCount > 0
  const yMax = hasData ? Math.max(2, Math.ceil(maxCount)) : 4

  const chartWidth = 640
  const chartHeight = 196
  const padLeft = 36
  const padRight = 22
  const padTop = 18
  const padBottom = 32
  const plotWidth = chartWidth - padLeft - padRight
  const plotHeight = chartHeight - padTop - padBottom

  const points = series.map((item, index) => {
    const x =
      series.length > 1
        ? padLeft + (plotWidth * index) / (series.length - 1)
        : padLeft + plotWidth / 2
    const y = padTop + plotHeight - (item.sessionCount / yMax) * plotHeight
    return { ...item, x, y }
  })

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotHeight).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotHeight).toFixed(1)} Z`
      : ''

  const tickValues =
    yMax <= 4
      ? Array.from({ length: yMax + 1 }, (_, i) => i)
      : [0, Math.round(yMax / 2), yMax]

  const activePoint = activeIndex !== null ? points[activeIndex] : null

  return (
    <section
      aria-label="Completed sessions over time"
      className="flex flex-col gap-5 rounded-3xl border border-white/[0.08] bg-[linear-gradient(155deg,rgba(244,241,234,0.028)_0%,rgba(255,255,255,0.01)_100%)] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-[0.8125rem] font-normal tracking-[0.14em] uppercase text-white/90">
            Completed Sessions
          </h3>
          <p className="text-[0.72rem] font-light text-white/46">
            {currentOption.hint}
          </p>
        </div>

        {/* Daily / Weekly / Monthly switcher */}
        <div
          role="tablist"
          aria-label="Session chart time range"
          className="inline-flex self-start rounded-full border border-white/12 bg-white/[0.04] p-1 sm:self-auto"
        >
          {VIEW_OPTIONS.map((option) => {
            const isSelected = option.id === range
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setRange(option.id)
                  setHoveredIndex(null)
                  setPinnedIndex(null)
                }}
                className={`rounded-full px-3 py-1 text-[0.65rem] tracking-[0.12em] uppercase transition-colors duration-200 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80 ${
                  isSelected
                    ? 'bg-emerald-200/18 text-emerald-100 ring-1 ring-emerald-200/32'
                    : 'text-white/52 hover:text-white/85'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Live readout */}
      <div aria-live="polite" className="min-h-6 text-[0.72rem] tabular-nums font-light">
        {activePoint ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/24 bg-emerald-200/[0.08] px-2.5 py-0.5 text-emerald-100/92">
            <span className="text-white/65">{activePoint.fullLabel}:</span>
            <span>
              {activePoint.sessionCount}{' '}
              {activePoint.sessionCount === 1 ? 'session' : 'sessions'}
            </span>
            <span className="text-emerald-200/55">
              · {formatDuration(activePoint.totalSeconds)}
            </span>
          </span>
        ) : (
          <span className="text-white/32">
            Only fully completed Focus sessions are plotted
          </span>
        )}
      </div>

      {!hasData ? (
        <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 text-center">
          <p className="text-[0.8rem] font-light text-white/55">
            No completed sessions recorded for this view yet.
          </p>
        </div>
      ) : (
        <div
          className="w-full overflow-hidden"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="h-auto max-h-[320px] w-full overflow-visible"
            role="img"
            aria-label={`Completed sessions (${currentOption.label}). ${series
              .map((s) => `${s.label}: ${s.sessionCount}`)
              .join(', ')}`}
          >
            <defs>
              <linearGradient
                id="sessionsAreaFill"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="rgba(110, 231, 183, 0.28)" />
                <stop offset="100%" stopColor="rgba(110, 231, 183, 0.01)" />
              </linearGradient>
            </defs>

            {/* Horizontal gridlines */}
            {tickValues.map((value) => {
              const y = padTop + plotHeight - (value / yMax) * plotHeight
              return (
                <g key={value}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={chartWidth - padRight}
                    y2={y}
                    stroke={
                      value === 0
                        ? 'rgba(255,255,255,0.16)'
                        : 'rgba(255,255,255,0.06)'
                    }
                    strokeWidth="1"
                    strokeDasharray={value === 0 ? undefined : '3 4'}
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="rgba(255,255,255,0.42)"
                    fontSize="10"
                    className="tabular-nums"
                  >
                    {value}
                  </text>
                </g>
              )
            })}

            {/* Area & line */}
            <path d={areaPath} fill="url(#sessionsAreaFill)" />
            <path
              d={linePath}
              fill="none"
              stroke="rgba(134, 239, 172, 0.85)"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* Interactive data points */}
            {points.map((point, index) => {
              const isActive = activeIndex === index
              return (
                <g
                  key={point.key}
                  tabIndex={0}
                  role="button"
                  aria-label={`${point.fullLabel}: ${point.sessionCount} ${point.sessionCount === 1 ? 'session' : 'sessions'}, ${formatDuration(point.totalSeconds)}`}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                  onClick={() =>
                    setPinnedIndex((prev) => (prev === index ? null : index))
                  }
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      setPinnedIndex((prev) => (prev === index ? null : index))
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {/* Vertical guide on hover */}
                  {isActive && (
                    <line
                      x1={point.x}
                      y1={padTop}
                      x2={point.x}
                      y2={padTop + plotHeight}
                      stroke="rgba(167,243,208,0.28)"
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Generous hit target */}
                  <circle cx={point.x} cy={point.y} r="18" fill="transparent" />

                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={isActive ? 5.5 : 3.75}
                    fill={
                      point.sessionCount > 0 ? '#bbf7d0' : 'rgba(255,255,255,0.35)'
                    }
                    stroke="#081410"
                    strokeWidth="2"
                    className="transition-[r] duration-150 motion-reduce:transition-none"
                  />

                  <text
                    x={point.x}
                    y={chartHeight - 10}
                    textAnchor="middle"
                    fill={
                      isActive || point.isToday
                        ? 'rgba(167,243,208,0.95)'
                        : 'rgba(255,255,255,0.52)'
                    }
                    fontSize="10.5"
                    fontWeight={point.isToday ? '500' : '400'}
                  >
                    {point.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      )}
    </section>
  )
}
