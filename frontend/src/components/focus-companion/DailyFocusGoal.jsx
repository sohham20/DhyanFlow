import { useState } from 'react'
import {
  MAX_DAILY_GOAL_HOURS,
  MIN_DAILY_GOAL_HOURS,
  formatFocusDuration,
} from '../../utils/focusStorage'

const PRESET_HOURS = [2, 3, 4]

/**
 * Daily focus goal selector and progress bar.
 * Completed time reflects only verified stored session data (no invented time).
 */
export function DailyFocusGoal({
  dailyGoalMinutes,
  completedFocusMinutes,
  goalProgressPercent,
  onSetGoalHours,
}) {
  const [customDraft, setCustomDraft] = useState('')
  const [error, setError] = useState('')

  const goalHours = dailyGoalMinutes / 60

  const handleCustomSubmit = (event) => {
    event.preventDefault()
    const ok = onSetGoalHours(customDraft)
    if (!ok) {
      setError(`Enter ${MIN_DAILY_GOAL_HOURS}–${MAX_DAILY_GOAL_HOURS} hours.`)
      return
    }
    setCustomDraft('')
    setError('')
  }

  return (
    <section aria-label="Daily Focus Goal" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[0.6875rem] font-normal tracking-[0.2em] uppercase text-white/80">
          Daily Focus Goal
        </h3>
        <span className="text-[0.6875rem] tabular-nums tracking-[0.06em] text-white/55 font-light">
          {formatFocusDuration(completedFocusMinutes)} /{' '}
          {formatFocusDuration(dailyGoalMinutes)}
        </span>
      </div>

      {/* Goal progress bar */}
      <div
        role="progressbar"
        aria-label="Daily focus goal progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={goalProgressPercent}
        className="h-1 w-full overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full rounded-full bg-white/75 transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${goalProgressPercent}%` }}
        />
      </div>

      {/* Preset hour targets */}
      <div className="flex items-center gap-2">
        {PRESET_HOURS.map((hours) => {
          const isSelected = Math.abs(goalHours - hours) < 0.01
          return (
            <button
              key={hours}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                onSetGoalHours(hours)
                setError('')
              }}
              className={`flex-1 rounded-md border py-1.5 text-[0.6875rem] tabular-nums tracking-[0.12em] uppercase transition-colors duration-200 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/75 ${
                isSelected
                  ? 'border-white/45 bg-white/14 text-white/95 font-normal'
                  : 'border-white/12 bg-white/4 text-white/55 hover:border-white/28 hover:text-white/85 font-light'
              }`}
            >
              {hours}h
            </button>
          )
        })}
      </div>

      {/* Custom target input */}
      <form onSubmit={handleCustomSubmit} className="flex items-center gap-2">
        <label htmlFor="daily-goal-custom" className="sr-only">
          Custom daily focus goal in hours
        </label>
        <input
          id="daily-goal-custom"
          type="number"
          inputMode="decimal"
          min={MIN_DAILY_GOAL_HOURS}
          max={MAX_DAILY_GOAL_HOURS}
          step={0.5}
          value={customDraft}
          onChange={(event) => {
            setCustomDraft(event.target.value)
            if (error) setError('')
          }}
          placeholder="Custom hours (e.g. 2.5)"
          className="min-w-0 flex-1 rounded-md border border-white/12 bg-white/6 px-3 py-1.5 text-[0.75rem] tabular-nums font-light text-white/90 placeholder:text-white/35 transition-colors duration-200 focus:border-white/35 focus:bg-white/9 focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 rounded-md border border-white/15 bg-white/6 px-3 py-1.5 text-[0.625rem] tracking-[0.18em] uppercase text-white/75 transition-colors duration-200 cursor-pointer hover:border-white/35 hover:bg-white/12 hover:text-white focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/75"
        >
          Set
        </button>
      </form>

      {error && (
        <p role="alert" className="text-[0.6875rem] font-light text-amber-200/80">
          {error}
        </p>
      )}

      <p className="text-[0.6875rem] leading-relaxed font-light text-white/38">
        Session tracking will auto-update here once completed Pomodoro sessions
        are wired to the timer.
      </p>
    </section>
  )
}
