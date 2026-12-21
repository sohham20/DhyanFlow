import { useState } from 'react'
import { Target } from 'lucide-react'
import {
  MAX_DAILY_GOAL_HOURS,
  MIN_DAILY_GOAL_HOURS,
  formatFocusDuration,
} from '../../utils/focusStorage'
import { SettingsSection } from './SettingsSection'

const PRESET_HOURS = [2, 3, 4]

/**
 * Daily Goal card synced directly with Focus Companion and Focus Statistics.
 */
export function DailyGoalSettingsCard({ dailyGoalMinutes, onSetGoalHours }) {
  const [customDraft, setCustomDraft] = useState('')
  const [goalError, setGoalError] = useState('')

  const goalHours = dailyGoalMinutes / 60

  const handleGoalSubmit = (event) => {
    event.preventDefault()
    const ok = onSetGoalHours(customDraft)
    if (!ok) {
      setGoalError(
        `Enter between ${MIN_DAILY_GOAL_HOURS} and ${MAX_DAILY_GOAL_HOURS} hours.`
      )
      return
    }
    setCustomDraft('')
    setGoalError('')
  }

  return (
    <SettingsSection
      title="Daily Goal"
      subtitle="Set a calm daily focus intention shared across your workspace."
      icon={Target}
      action={
        <span className="shrink-0 rounded-full border border-emerald-200/24 bg-emerald-200/[0.1] px-2.5 py-0.5 text-[0.72rem] tabular-nums text-emerald-100/94">
          {formatFocusDuration(dailyGoalMinutes)}
        </span>
      }
    >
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
                setGoalError('')
              }}
              className={`flex-1 rounded-xl border py-2 text-[0.74rem] tabular-nums tracking-[0.1em] transition-all duration-200 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80 ${
                isSelected
                  ? 'border-emerald-200/48 bg-emerald-200/[0.16] text-[#f5f2ea] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'border-white/10 bg-white/[0.03] text-white/56 hover:border-white/25 hover:text-white/88'
              }`}
            >
              {hours}h
            </button>
          )
        })}
      </div>

      <form onSubmit={handleGoalSubmit} className="flex items-center gap-2">
        <label htmlFor="settings-daily-goal" className="sr-only">
          Custom daily focus goal in hours
        </label>
        <input
          id="settings-daily-goal"
          type="number"
          inputMode="decimal"
          min={MIN_DAILY_GOAL_HOURS}
          max={MAX_DAILY_GOAL_HOURS}
          step={0.5}
          value={customDraft}
          onChange={(event) => {
            setCustomDraft(event.target.value)
            if (goalError) setGoalError('')
          }}
          placeholder="Custom hours (e.g. 2.5)"
          className="min-w-0 flex-1 rounded-xl border border-white/12 bg-white/[0.045] px-3 py-2 text-[0.78rem] tabular-nums font-light text-[#f5f2ea] placeholder:text-white/36 hover:border-white/20 focus:border-emerald-200/46 focus:bg-white/[0.07] focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xl border border-emerald-200/28 bg-emerald-200/[0.1] px-4 py-2 text-[0.65rem] tracking-[0.16em] uppercase text-emerald-100 transition-colors duration-200 cursor-pointer hover:border-emerald-200/50 hover:bg-emerald-200/[0.18] hover:text-white focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
        >
          Set
        </button>
      </form>

      {goalError ? (
        <p role="alert" className="text-[0.68rem] font-light text-amber-200/88">
          {goalError}
        </p>
      ) : (
        <p className="mt-auto text-[0.7rem] font-light text-white/40">
          Synchronized automatically with Focus Companion and Focus Statistics.
        </p>
      )}
    </SettingsSection>
  )
}
