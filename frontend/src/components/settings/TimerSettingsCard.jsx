import { useState } from 'react'
import { RotateCcw, Timer } from 'lucide-react'
import {
  SETTINGS_LIMITS,
  validateTimerSetting,
} from '../../utils/settingsStorage'
import { SettingsSection } from './SettingsSection'
import { SettingToggle } from './SettingToggle'

const FIELDS = [
  { key: 'focusMinutes', label: 'Focus', unit: 'min' },
  { key: 'shortBreakMinutes', label: 'Short Break', unit: 'min' },
  { key: 'longBreakMinutes', label: 'Long Break', unit: 'min' },
  {
    key: 'sessionsBeforeLongBreak',
    label: 'Long Break Interval',
    unit: 'rounds',
  },
]

/**
 * Timer Rhythm card combining duration/interval settings, safe live-timer
 * messaging, and both automation toggles (Auto-skip breaks & Auto-start next).
 */
export function TimerSettingsCard({
  timerSettings,
  timerStatus,
  onUpdateTimer,
  onResetDefaults,
}) {
  const [drafts, setDrafts] = useState({
    focusMinutes: String(timerSettings.focusMinutes),
    shortBreakMinutes: String(timerSettings.shortBreakMinutes),
    longBreakMinutes: String(timerSettings.longBreakMinutes),
    sessionsBeforeLongBreak: String(timerSettings.sessionsBeforeLongBreak),
  })
  const [errors, setErrors] = useState({})
  const [savedNotice, setSavedNotice] = useState('')

  const isTimerActive = timerStatus === 'running' || timerStatus === 'paused'

  const handleChange = (key, rawValue) => {
    setDrafts((prev) => ({ ...prev, [key]: rawValue }))
    setSavedNotice('')

    const check = validateTimerSetting(key, rawValue)
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, [key]: check.error }))
      return
    }

    setErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
    onUpdateTimer({ [key]: check.value })
    setSavedNotice(
      isTimerActive
        ? 'Saved. Applies on reset, mode switch, or next round.'
        : 'Saved.'
    )
  }

  const handleRestoreDefaults = () => {
    onResetDefaults()
    setDrafts({
      focusMinutes: String(SETTINGS_LIMITS.focusMinutes.default),
      shortBreakMinutes: String(SETTINGS_LIMITS.shortBreakMinutes.default),
      longBreakMinutes: String(SETTINGS_LIMITS.longBreakMinutes.default),
      sessionsBeforeLongBreak: String(
        SETTINGS_LIMITS.sessionsBeforeLongBreak.default
      ),
    })
    setErrors({})
    setSavedNotice(
      isTimerActive
        ? 'Defaults restored. Active session stays running.'
        : 'Defaults restored.'
    )
  }

  return (
    <SettingsSection
      title="Timer Rhythm"
      subtitle={
        isTimerActive
          ? 'Active countdown stays untouched — edits apply on reset or next round.'
          : 'Changes apply immediately while the timer is idle.'
      }
      icon={Timer}
      action={
        <button
          type="button"
          onClick={handleRestoreDefaults}
          title="Restore default timer settings"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.035] px-2.5 py-1 text-[0.625rem] tracking-[0.14em] uppercase text-white/56 transition-colors duration-200 cursor-pointer hover:border-emerald-200/38 hover:bg-emerald-200/[0.08] hover:text-emerald-100 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
        >
          <RotateCcw className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
          <span className="hidden sm:inline">Defaults</span>
        </button>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((field) => {
          const limit = SETTINGS_LIMITS[field.key]
          const fieldError = errors[field.key]
          return (
            <div key={field.key} className="flex flex-col gap-1.5">
              <label
                htmlFor={`setting-${field.key}`}
                className="text-[0.64rem] font-normal tracking-[0.14em] uppercase text-white/56"
              >
                {field.label}
              </label>
              <div
                className={`flex items-center rounded-xl border bg-white/[0.045] px-3 py-2 transition-colors duration-200 hover:border-white/20 focus-within:bg-white/[0.075] ${
                  fieldError
                    ? 'border-amber-200/50 focus-within:border-amber-200/75'
                    : 'border-white/12 focus-within:border-emerald-200/46'
                }`}
              >
                <input
                  id={`setting-${field.key}`}
                  type="number"
                  inputMode="numeric"
                  min={limit.min}
                  max={limit.max}
                  step={1}
                  value={drafts[field.key]}
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={
                    fieldError ? `setting-${field.key}-error` : undefined
                  }
                  onChange={(event) =>
                    handleChange(field.key, event.target.value)
                  }
                  className="min-w-0 flex-1 bg-transparent text-[0.95rem] font-light tabular-nums text-[#f5f2ea] focus:outline-none"
                />
                <span className="ml-2 shrink-0 text-[0.65rem] font-light text-white/40">
                  {field.unit}
                </span>
              </div>
              {fieldError ? (
                <span
                  id={`setting-${field.key}-error`}
                  role="alert"
                  className="text-[0.65rem] font-light text-amber-200/88"
                >
                  {fieldError}
                </span>
              ) : (
                <span className="text-[0.6rem] font-light text-white/32">
                  {limit.min}–{limit.max} {field.unit}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {savedNotice && Object.keys(errors).length === 0 && (
        <p
          role="status"
          className="-mt-1 text-[0.69rem] font-light text-emerald-200/82"
        >
          {savedNotice}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3.5 border-t border-white/[0.08] pt-4">
        <span className="text-[0.625rem] font-normal tracking-[0.2em] uppercase text-emerald-200/72">
          Automation
        </span>

        <SettingToggle
          id="setting-auto-skip-breaks"
          label="Auto-skip breaks"
          description="Skip short and long breaks and return straight to Focus."
          checked={timerSettings.autoSkipBreaks}
          onChange={(checked) => onUpdateTimer({ autoSkipBreaks: checked })}
        />

        <SettingToggle
          id="setting-auto-start-next"
          label="Auto-start next session"
          description={`Start the next eligible round automatically (Long Break every ${timerSettings.sessionsBeforeLongBreak} Focus ${timerSettings.sessionsBeforeLongBreak === 1 ? 'round' : 'rounds'}).`}
          checked={timerSettings.autoStartNext}
          onChange={(checked) => onUpdateTimer({ autoStartNext: checked })}
        />
      </div>
    </SettingsSection>
  )
}
