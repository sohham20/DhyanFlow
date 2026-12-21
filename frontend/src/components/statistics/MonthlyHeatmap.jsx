import { useState } from 'react'
import { formatDuration } from '../../utils/focusAnalytics'
import { buildMonthlyCalendarGrid } from './journeyViewHelpers'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const LEVEL_STYLES = {
  0: 'border-white/[0.06] bg-white/[0.03] text-white/38',
  1: 'border-emerald-200/18 bg-emerald-200/[0.14] text-emerald-100/85',
  2: 'border-emerald-200/28 bg-emerald-300/[0.24] text-emerald-50',
  3: 'border-emerald-200/42 bg-emerald-300/[0.38] text-[#f5f2ea]',
  4: 'border-emerald-100/58 bg-emerald-300/[0.58] text-[#05140e]',
}

/**
 * Calendar-style monthly focus activity heatmap driven strictly by real recorded sessions.
 * Uses calm sage-to-emerald intensity levels to reveal consistent and quiet days.
 */
export function MonthlyHeatmap({ sessions, monthlyWeeklySeries, monthFocusSeconds }) {
  const [hoveredKey, setHoveredKey] = useState(null)
  const [pinnedKey, setPinnedKey] = useState(null)

  const calendar = buildMonthlyCalendarGrid(sessions)
  const activeKey = hoveredKey ?? pinnedKey
  const selectedCell =
    calendar.cells.find((c) => c.type === 'day' && c.key === activeKey) ?? null

  const maxWeekSeconds = monthlyWeeklySeries.reduce(
    (max, item) => Math.max(max, item.totalSeconds),
    0
  )

  return (
    <section
      aria-label="Monthly focus journey"
      className="flex flex-col gap-7"
    >
      {/* Chapter header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <span className="text-[0.65rem] font-normal tracking-[0.26em] uppercase text-emerald-200/72">
            02 · Consistency
          </span>
          <h2 className="stats-editorial-title text-[1.6rem] sm:text-[1.9rem] font-normal leading-tight text-[#f5f2ea]">
            Monthly Focus Journey
          </h2>
          <p className="text-[0.8125rem] font-light text-white/50">
            {calendar.monthLabel} · {calendar.activeDays}{' '}
            {calendar.activeDays === 1 ? 'active day' : 'active days'} ·{' '}
            {formatDuration(monthFocusSeconds)} total
          </p>
        </div>

        {/* Calm intensity legend */}
        <div className="flex items-center gap-2 text-[0.65rem] font-light text-white/44">
          <span>Quiet</span>
          <div className="flex items-center gap-1" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((level) => (
              <span
                key={level}
                className={`h-3 w-3 rounded-[4px] border ${LEVEL_STYLES[level]}`}
              />
            ))}
          </div>
          <span>Deep</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:gap-10 lg:items-start">
        {/* Calendar heatmap grid */}
        <div className="flex flex-col gap-3 rounded-3xl border border-white/[0.08] bg-[linear-gradient(155deg,rgba(244,241,234,0.032)_0%,rgba(255,255,255,0.012)_100%)] p-5 sm:p-6">
          {/* Weekday labels */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="text-center text-[0.625rem] font-normal tracking-[0.14em] uppercase text-white/38"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Day tiles */}
          <div
            className="grid grid-cols-7 gap-1.5 sm:gap-2"
            onMouseLeave={() => setHoveredKey(null)}
          >
            {calendar.cells.map((cell) => {
              if (cell.type === 'empty') {
                return (
                  <div
                    key={cell.key}
                    aria-hidden="true"
                    className="h-11 sm:h-12 lg:h-14"
                  />
                )
              }

              const isSelected = activeKey === cell.key
              const isPinned = pinnedKey === cell.key
              const baseTone = cell.isFuture
                ? 'border-white/[0.04] bg-transparent text-white/22'
                : LEVEL_STYLES[cell.level]

              return (
                <button
                  key={cell.key}
                  type="button"
                  aria-pressed={isPinned}
                  onMouseEnter={() => setHoveredKey(cell.key)}
                  onFocus={() => setHoveredKey(cell.key)}
                  onBlur={() => setHoveredKey(null)}
                  onClick={() =>
                    setPinnedKey((prev) => (prev === cell.key ? null : cell.key))
                  }
                  aria-label={`${cell.label}: ${formatDuration(cell.totalSeconds)}, ${cell.sessionCount} ${cell.sessionCount === 1 ? 'session' : 'sessions'}`}
                  className={`relative flex h-11 sm:h-12 lg:h-14 items-center justify-center rounded-xl border text-[0.72rem] tabular-nums transition-all duration-200 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80 motion-reduce:transition-none ${baseTone} ${
                    cell.isToday
                      ? 'ring-1 ring-[#f4f1ea]/55 ring-offset-1 ring-offset-[#0a1214]'
                      : ''
                  } ${
                    isSelected
                      ? 'scale-[1.06] border-emerald-100/75 shadow-[0_0_16px_rgba(110,231,183,0.22)]'
                      : 'hover:border-emerald-200/45'
                  }`}
                >
                  {cell.day}
                </button>
              )
            })}
          </div>

          {/* Interactive detail readout */}
          <div
            aria-live="polite"
            className="mt-1 flex min-h-7 items-center justify-between border-t border-white/[0.07] pt-3 text-[0.74rem] font-light"
          >
            {selectedCell ? (
              <>
                <span className="text-[#f5f2ea]/88">{selectedCell.label}</span>
                <span className="tabular-nums text-emerald-200/85">
                  {selectedCell.totalSeconds > 0
                    ? `${formatDuration(selectedCell.totalSeconds)} · ${selectedCell.sessionCount} ${selectedCell.sessionCount === 1 ? 'session' : 'sessions'}`
                    : selectedCell.isFuture
                      ? 'Upcoming day'
                      : 'No completed sessions'}
                </span>
              </>
            ) : (
              <span className="text-white/38">
                Hover or tap any day to inspect real focus time
              </span>
            )}
          </div>
        </div>

        {/* Compact monthly weekly rhythm bars */}
        <div className="flex flex-col gap-5 rounded-3xl border border-white/[0.08] bg-[linear-gradient(155deg,rgba(167,243,208,0.035)_0%,rgba(255,255,255,0.012)_100%)] p-5 sm:p-6">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-[0.75rem] font-normal tracking-[0.16em] uppercase text-white/82">
              Weekly Rhythm
            </h3>
            <p className="text-[0.72rem] font-light text-white/44">
              How each week contributes to {calendar.monthLabel}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {monthlyWeeklySeries.map((week) => {
              const percent =
                maxWeekSeconds > 0
                  ? Math.round((week.totalSeconds / maxWeekSeconds) * 100)
                  : 0
              return (
                <div key={week.key} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-[0.74rem]">
                    <span className="font-light text-white/68">
                      {week.fullLabel}
                    </span>
                    <span className="shrink-0 tabular-nums font-normal text-[#f5f2ea]/88">
                      {formatDuration(week.totalSeconds)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-[linear-gradient(90deg,rgba(244,241,234,0.55)_0%,rgba(167,243,208,0.75)_45%,rgba(52,211,153,0.92)_100%)] transition-[width] duration-500 ease-out motion-reduce:transition-none"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  {week.sessionCount > 0 && (
                    <span className="text-[0.65rem] tabular-nums font-light text-emerald-200/62">
                      {week.sessionCount}{' '}
                      {week.sessionCount === 1 ? 'session' : 'sessions'}
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          {monthFocusSeconds === 0 && (
            <p className="border-t border-white/[0.07] pt-3 text-[0.72rem] font-light text-white/42">
              Weekly bars will fill gently as you complete Focus rounds this month.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
