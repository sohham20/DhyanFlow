import { useEffect } from 'react'
import { ArrowLeft, Leaf } from 'lucide-react'
import { DailyGoalSettingsCard } from './DailyGoalSettingsCard'
import { EnvironmentSettingsCard } from './EnvironmentSettingsCard'
import { SoundSettingsCard } from './SoundSettingsCard'
import { TimerSettingsCard } from './TimerSettingsCard'

/**
 * Restored & refined botanical 2-column Settings experience for DhyanFlow.
 * Balances visual depth, authentic environment previews, and calm compact spacing
 * while keeping both automation toggles and every live preference intact.
 */
export function SettingsPage({
  settings,
  activeEnvironment,
  timerStatus,
  timerFormattedTime,
  timerModeLabel,
  volume,
  dailyGoalMinutes,
  isCompanionOpen,
  onBack,
  onUpdateTimer,
  onResetTimerDefaults,
  onSelectDefaultEnvironment,
  onVolumeChange,
  onSetGoalHours,
}) {
  // Allow Escape to return to the timer when Focus Companion is closed.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isCompanionOpen) {
        onBack()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isCompanionOpen, onBack])

  const showLiveTimerPill =
    timerStatus === 'running' || timerStatus === 'paused'

  return (
    <div
      role="region"
      aria-label="Settings"
      className="fixed inset-0 z-20 overflow-y-auto companion-scroll bg-[radial-gradient(circle_at_24%_10%,rgba(24,56,44,0.48)_0%,rgba(8,14,18,0.84)_46%,rgba(6,10,13,0.92)_100%)] backdrop-blur-2xl"
    >
      <div className="relative mx-auto flex min-h-full w-full md:w-[88%] max-w-[1680px] flex-col gap-6 px-5 pt-5 pb-10 sm:px-8 sm:pt-6 md:px-12 xl:px-10">
        {/* Top bar — right-offset aware on mobile so Focus Orb never overlaps */}
        <header className="flex flex-wrap items-center justify-between gap-3 pl-14 md:pl-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.055] px-3.5 py-2 text-[0.68rem] font-normal tracking-[0.16em] uppercase text-[#f5f2ea]/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-200 cursor-pointer hover:border-emerald-200/38 hover:bg-emerald-200/[0.1] hover:text-white active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
          >
            <ArrowLeft className="h-3.5 w-3.5 stroke-[1.8]" aria-hidden="true" />
            <span>Back to Timer</span>
          </button>

          {showLiveTimerPill && (
            <button
              type="button"
              onClick={onBack}
              aria-label={`Return to active ${timerModeLabel} timer at ${timerFormattedTime}`}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200/28 bg-emerald-200/[0.1] px-3.5 py-1.5 text-[0.7rem] tabular-nums font-light text-emerald-100 transition-colors duration-200 cursor-pointer hover:border-emerald-200/48 hover:bg-emerald-200/[0.16] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  timerStatus === 'running'
                    ? 'bg-emerald-300 animate-pulse motion-reduce:animate-none'
                    : 'bg-amber-200/80'
                }`}
              />
              <span className="tracking-[0.06em]">{timerFormattedTime}</span>
              <span className="text-[0.6rem] uppercase tracking-[0.12em] text-emerald-200/65">
                {timerStatus === 'paused' ? 'Paused' : timerModeLabel}
              </span>
            </button>
          )}
        </header>

        {/* Refined editorial header */}
        <div className="flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-2 text-[0.64rem] font-normal tracking-[0.26em] uppercase text-emerald-200/76">
            <Leaf className="h-3.5 w-3.5 stroke-[1.6]" aria-hidden="true" />
            <span>DhyanFlow · Preferences</span>
          </span>
          <h1 className="stats-editorial-title text-[2rem] sm:text-[2.35rem] leading-[1.08] font-normal tracking-[-0.02em] text-[#f5f2ea]">
            Personal <span className="italic text-emerald-200/90">Settings</span>
          </h1>
          <p className="max-w-lg text-[0.82rem] leading-relaxed font-light text-white/52">
            Shape your timer cadence, nature sanctuary, and ambient sound.
            Every preference saves automatically to this browser.
          </p>
        </div>

        {/* Balanced 2-column botanical grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5 xl:gap-6 lg:items-stretch">
          <TimerSettingsCard
            timerSettings={settings.timer}
            timerStatus={timerStatus}
            onUpdateTimer={onUpdateTimer}
            onResetDefaults={onResetTimerDefaults}
          />

          <EnvironmentSettingsCard
            defaultEnvironment={settings.environment.defaultEnvironment}
            activeEnvironment={activeEnvironment}
            onSelectDefaultEnvironment={onSelectDefaultEnvironment}
          />

          <SoundSettingsCard volume={volume} onVolumeChange={onVolumeChange} />

          <DailyGoalSettingsCard
            dailyGoalMinutes={dailyGoalMinutes}
            onSetGoalHours={onSetGoalHours}
          />
        </div>

        <footer className="flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center">
          <p className="text-[0.71rem] font-light text-white/38">
            Stored locally in your browser. Tasks, notes, and focus history stay
            untouched.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="shrink-0 text-[0.68rem] font-normal tracking-[0.18em] uppercase text-emerald-200/82 transition-colors duration-200 cursor-pointer hover:text-emerald-100 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
          >
            Return to Timer →
          </button>
        </footer>
      </div>
    </div>
  )
}
