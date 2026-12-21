import { useState } from 'react'
import { formatCompactMinutes, formatDuration } from '../../utils/focusAnalytics'

/**
 * Lightweight, accessible SVG vertical bar chart styled for DhyanFlow.
 * Displays real focus time buckets with interactive hover/focus/tap details.
 */
export function FocusBarChart({
  title,
  subtitle,
  data,
  emptyMessage = 'No completed focus sessions in this period yet.',
  gradientId = 'focusBarGradient',
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const [pinnedIndex, setPinnedIndex] = useState(null)
  const activeIndex = hoveredIndex ?? pinnedIndex

  const maxSeconds = data.reduce((max, item) => Math.max(max, item.totalSeconds), 0)
  const hasData = maxSeconds > 0
  // Round ceiling to a calm multiple of 15 minutes (900s) for clean Y-axis ticks.
  const niceMaxSeconds = hasData
    ? Math.max(15 * 60, Math.ceil(maxSeconds / (15 * 60)) * (15 * 60))
    : 60 * 60

  const chartWidth = 420
  const chartHeight = 176
  const padLeft = 40
  const padRight = 12
  const padTop = 14
  const padBottom = 30
  const plotWidth = chartWidth - padLeft - padRight
  const plotHeight = chartHeight - padTop - padBottom

  const stepWidth = data.length > 0 ? plotWidth / data.length : plotWidth
  const barWidth = Math.min(34, Math.max(14, stepWidth * 0.56))
  const ticks = [0, 0.5, 1]

  const activeItem = activeIndex !== null ? data[activeIndex] : null

  return (
    <section
      aria-label={title}
      className="flex flex-col gap-5 rounded-3xl border border-white/[0.08] bg-[linear-gradient(155deg,rgba(244,241,234,0.03)_0%,rgba(255,255,255,0.012)_100%)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-[0.8125rem] font-normal tracking-[0.14em] uppercase text-white/90">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[0.72rem] font-light text-white/46">{subtitle}</p>
          )}
        </div>

        {/* Dynamic hover/focus readout pill */}
        <div
          aria-live="polite"
          className="min-h-6 text-right text-[0.7rem] tabular-nums font-light"
        >
          {activeItem ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/24 bg-emerald-200/[0.08] px-2.5 py-0.5 text-emerald-100/92">
              <span className="text-white/65">{activeItem.fullLabel}:</span>
              <span>{formatDuration(activeItem.totalSeconds)}</span>
              <span className="text-emerald-200/55">
                ({activeItem.sessionCount}{' '}
                {activeItem.sessionCount === 1 ? 'session' : 'sessions'})
              </span>
            </span>
          ) : (
            <span className="text-white/32">Hover or tap a bar for details</span>
          )}
        </div>
      </div>

      {!hasData ? (
        <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 text-center">
          <p className="text-[0.8rem] font-light text-white/55">{emptyMessage}</p>
        </div>
      ) : (
        <div
          className="w-full overflow-hidden"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="h-auto max-h-[300px] w-full overflow-visible"
            role="img"
            aria-label={`${title}. ${data
              .map((d) => `${d.label}: ${formatDuration(d.totalSeconds)}`)
              .join(', ')}`}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(244, 241, 234, 0.85)" />
                <stop offset="40%" stopColor="rgba(167, 243, 208, 0.88)" />
                <stop offset="100%" stopColor="rgba(52, 211, 153, 0.34)" />
              </linearGradient>
              <linearGradient
                id={`${gradientId}-active`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#f5f2ea" />
                <stop offset="50%" stopColor="rgba(187, 247, 208, 0.98)" />
                <stop offset="100%" stopColor="rgba(52, 211, 153, 0.65)" />
              </linearGradient>
            </defs>

            {/* Subtle horizontal reference lines */}
            {ticks.map((fraction) => {
              const y = padTop + plotHeight - fraction * plotHeight
              return (
                <g key={fraction}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={chartWidth - padRight}
                    y2={y}
                    stroke={
                      fraction === 0
                        ? 'rgba(255,255,255,0.16)'
                        : 'rgba(255,255,255,0.06)'
                    }
                    strokeWidth="1"
                    strokeDasharray={fraction === 0 ? undefined : '3 4'}
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="rgba(255,255,255,0.42)"
                    fontSize="9.5"
                    className="tabular-nums"
                  >
                    {formatCompactMinutes(niceMaxSeconds * fraction)}
                  </text>
                </g>
              )
            })}

            {/* Data bars */}
            {data.map((item, index) => {
              const centerX = padLeft + stepWidth * index + stepWidth / 2
              const ratio =
                niceMaxSeconds > 0 ? item.totalSeconds / niceMaxSeconds : 0
              const barHeight =
                item.totalSeconds > 0 ? Math.max(4, ratio * plotHeight) : 0
              const x = centerX - barWidth / 2
              const y = padTop + plotHeight - barHeight
              const isActive = activeIndex === index

              return (
                <g
                  key={item.key}
                  tabIndex={0}
                  role="button"
                  aria-label={`${item.fullLabel}: ${formatDuration(item.totalSeconds)}, ${item.sessionCount} ${item.sessionCount === 1 ? 'session' : 'sessions'}`}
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
                  {/* Generous invisible hit area for effortless touch/hover */}
                  <rect
                    x={padLeft + stepWidth * index}
                    y={padTop}
                    width={stepWidth}
                    height={plotHeight + padBottom}
                    fill="transparent"
                  />

                  {/* Subtle active hover backdrop */}
                  {isActive && (
                    <rect
                      x={x - 4}
                      y={padTop}
                      width={barWidth + 8}
                      height={plotHeight}
                      rx="6"
                      fill="rgba(167,243,208,0.05)"
                    />
                  )}

                  {barHeight > 0 ? (
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx={Math.min(6, barHeight / 2)}
                      fill={
                        isActive
                          ? `url(#${gradientId}-active)`
                          : `url(#${gradientId})`
                      }
                      className="transition-opacity duration-200 motion-reduce:transition-none"
                    />
                  ) : (
                    <rect
                      x={x}
                      y={padTop + plotHeight - 2}
                      width={barWidth}
                      height={2}
                      rx={1}
                      fill="rgba(255,255,255,0.12)"
                    />
                  )}

                  <text
                    x={centerX}
                    y={chartHeight - 10}
                    textAnchor="middle"
                    fill={
                      isActive || item.isToday
                        ? 'rgba(167,243,208,0.94)'
                        : 'rgba(255,255,255,0.52)'
                    }
                    fontSize="10"
                    fontWeight={item.isToday ? '500' : '400'}
                  >
                    {item.label}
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
