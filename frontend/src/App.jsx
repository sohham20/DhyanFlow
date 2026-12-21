import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BarChart3, Settings } from 'lucide-react'
import { EnvironmentBackground } from './components/environment/EnvironmentBackground'
import { EnvironmentSwitcher } from './components/environment/EnvironmentSwitcher'
import { SoundControl } from './components/environment/SoundControl'
import { FocusCompanion } from './components/focus-companion/FocusCompanion'
import { SettingsPage } from './components/settings/SettingsPage'
import { StatisticsPage } from './components/statistics/StatisticsPage'
import { ModeSelector } from './components/timer/ModeSelector'
import { TimerControls } from './components/timer/TimerControls'
import { TimerRing } from './components/timer/TimerRing'
import { useAmbientAudio } from './hooks/useAmbientAudio'
import { useFocusCompanion } from './hooks/useFocusCompanion'
import { useFocusSessions } from './hooks/useFocusSessions'
import { usePomodoroTimer } from './hooks/usePomodoroTimer'
import { useSettings } from './hooks/useSettings'
import { ENVIRONMENTS } from './utils/environments'
import { getLocalDateKey } from './utils/focusSessionStorage'
import { loadSettings, resolveStartupEnvironment } from './utils/settingsStorage'

function App() {
  const {
    settings,
    updateTimer,
    updateEnvironment,
    updateSound,
    resetTimerDefaults,
  } = useSettings()

  const [environment, setEnvironment] = useState(() =>
    resolveStartupEnvironment(loadSettings())
  )
  const [activeView, setActiveView] = useState('timer')
  const environmentRef = useRef(environment)

  useEffect(() => {
    environmentRef.current = environment
  }, [environment])

  const activeEnvConfig = ENVIRONMENTS[environment]
  const focusCompanion = useFocusCompanion()
  const { sessions, recordCompletedSession } = useFocusSessions()

  const handleFocusSessionComplete = useCallback(
    (session) => {
      recordCompletedSession({
        ...session,
        environment: environmentRef.current,
      })
    },
    [recordCompletedSession]
  )

  const todayKey = getLocalDateKey()
  const todayFocusSeconds = useMemo(
    () =>
      sessions.reduce(
        (sum, session) =>
          session.dateKey === todayKey ? sum + session.durationSeconds : sum,
        0
      ),
    [sessions, todayKey]
  )
  const completedFocusMinutes = Math.round(todayFocusSeconds / 60)
  const goalProgressPercent =
    focusCompanion.dailyGoalMinutes > 0
      ? Math.min(
          100,
          Math.round((todayFocusSeconds / (focusCompanion.dailyGoalMinutes * 60)) * 100)
        )
      : 0

  const audio = useAmbientAudio(
    activeEnvConfig?.audioSrc,
    settings.sound.masterVolume,
    {
      overlaySrc: activeEnvConfig?.overlayAudioSrc,
      overlayMix: activeEnvConfig?.overlayAudioMix,
      initialOverlayEnabled: settings.sound.midnightInsectsEnabled,
    }
  )

  const handleVolumeChange = useCallback(
    (nextVolume) => {
      const numeric = Number(nextVolume)
      if (!Number.isFinite(numeric)) return
      const clamped = Math.min(1, Math.max(0, Number(numeric.toFixed(2))))
      audio.setVolume(clamped)
      updateSound({ masterVolume: clamped })
    },
    [audio, updateSound]
  )

  const handleToggleOverlay = useCallback(() => {
    const nextEnabled = !settings.sound.midnightInsectsEnabled
    audio.setOverlayEnabled(nextEnabled)
    updateSound({ midnightInsectsEnabled: nextEnabled })
  }, [audio, settings.sound.midnightInsectsEnabled, updateSound])

  const handleSelectEnvironment = useCallback(
    (nextEnvironment) => {
      if (nextEnvironment === environment) return
      audio.stop()
      setEnvironment(nextEnvironment)
      updateEnvironment({ lastEnvironment: nextEnvironment })
    },
    [audio, environment, updateEnvironment]
  )

  const handleSelectDefaultEnvironment = useCallback(
    (nextEnvironment) => {
      updateEnvironment({
        defaultEnvironment: nextEnvironment,
        lastEnvironment: nextEnvironment,
      })
      if (nextEnvironment !== environment) {
        audio.stop()
        setEnvironment(nextEnvironment)
      }
    },
    [audio, environment, updateEnvironment]
  )

  const timerDurations = useMemo(
    () => ({
      focus: settings.timer.focusMinutes * 60,
      shortBreak: settings.timer.shortBreakMinutes * 60,
      longBreak: settings.timer.longBreakMinutes * 60,
    }),
    [
      settings.timer.focusMinutes,
      settings.timer.longBreakMinutes,
      settings.timer.shortBreakMinutes,
    ]
  )

  const {
    mode,
    currentMode,
    status,
    formattedTime,
    progress,
    isRunning,
    start,
    pause,
    resume,
    reset,
    selectMode,
  } = usePomodoroTimer(undefined, {
    onFocusSessionComplete: handleFocusSessionComplete,
    durations: timerDurations,
    sessionsBeforeLongBreak: settings.timer.sessionsBeforeLongBreak,
    autoSkipBreaks: settings.timer.autoSkipBreaks,
    autoStartNext: settings.timer.autoStartNext,
  })

  const isStatisticsView = activeView === 'statistics'
  const isSettingsView = activeView === 'settings'
  const isTimerView = activeView === 'timer'

  return (
    <main className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-hidden px-4 pt-6 pb-5 sm:px-8 sm:pt-8 sm:pb-6 [@media(max-height:500px)]:pt-3 [@media(max-height:500px)]:pb-3">
      <EnvironmentBackground environment={environment} />

      <FocusCompanion
        isOpen={focusCompanion.isOpen}
        onToggle={focusCompanion.togglePanel}
        onClose={focusCompanion.closePanel}
        activeTasks={focusCompanion.activeTasks}
        completedTasks={focusCompanion.completedTasks}
        totalTasks={focusCompanion.totalTasks}
        completedCount={focusCompanion.completedCount}
        taskProgressPercent={focusCompanion.taskProgressPercent}
        onAddTask={focusCompanion.addTask}
        onToggleTask={focusCompanion.toggleTask}
        onDeleteTask={focusCompanion.deleteTask}
        notes={focusCompanion.notes}
        onNotesChange={focusCompanion.setNotes}
        onClearNotes={focusCompanion.clearNotes}
        dailyGoalMinutes={focusCompanion.dailyGoalMinutes}
        completedFocusMinutes={completedFocusMinutes}
        goalProgressPercent={goalProgressPercent}
        onSetGoalHours={focusCompanion.setDailyGoalHours}
      />

      {/* Subtle top-right navigation cluster: Statistics + Settings */}
      {isTimerView && (
        <nav
          aria-label="Application views"
          className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-20 inline-flex h-10 items-center rounded-full border border-white/14 bg-white/[0.06] backdrop-blur-md transition-opacity duration-300 motion-reduce:transition-none ${
            isRunning
              ? 'opacity-28 hover:opacity-100 focus-within:opacity-100'
              : 'opacity-82 hover:opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveView('statistics')}
            aria-label="Open Focus Statistics"
            title="Focus Statistics"
            className="inline-flex h-full items-center gap-1.5 rounded-l-full px-2.5 sm:pl-3.5 sm:pr-3 text-[0.6875rem] font-light tracking-[0.16em] uppercase text-white/80 transition-colors duration-200 cursor-pointer hover:bg-emerald-200/[0.1] hover:text-white focus-visible:outline-1 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-200/80"
          >
            <BarChart3
              className="h-3.5 w-3.5 shrink-0 stroke-[1.7] text-emerald-200/85"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Stats</span>
          </button>

          <span aria-hidden="true" className="h-4 w-px bg-white/14" />

          <button
            type="button"
            onClick={() => setActiveView('settings')}
            aria-label="Open Settings"
            title="Settings"
            className="inline-flex h-full items-center justify-center rounded-r-full px-2.5 sm:px-3 text-white/75 transition-colors duration-200 cursor-pointer hover:bg-emerald-200/[0.1] hover:text-white focus-visible:outline-1 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-200/80"
          >
            <Settings
              className="h-3.5 w-3.5 shrink-0 stroke-[1.7]"
              aria-hidden="true"
            />
          </button>
        </nav>
      )}

      {/* Keep timer UI mounted in background when viewing Statistics or Settings */}
      <div className={isTimerView ? 'contents' : 'hidden'}>
        <header
          className={`relative z-10 flex w-full shrink-0 justify-center transition-opacity duration-700 motion-reduce:transition-none ${
            isRunning ? 'opacity-20' : 'opacity-65'
          }`}
        >
          <h1 className="text-xs font-light tracking-[0.34em] uppercase text-white/90 drop-shadow-[0_1px_10px_rgba(0,0,0,0.5)]">
            DhyanFlow
          </h1>
        </header>

        <section
          aria-label="Pomodoro timer"
          className="relative z-10 flex flex-1 flex-col items-center justify-center gap-8 py-4 sm:gap-10 [@media(max-height:500px)]:gap-3 [@media(max-height:500px)]:py-1 drop-shadow-[0_2px_20px_rgba(0,0,0,0.45)]"
        >
          <ModeSelector
            activeMode={mode}
            onSelectMode={selectMode}
            isRunning={isRunning}
          />

          <TimerRing
            formattedTime={formattedTime}
            progress={progress}
            modeLabel={currentMode.label}
            status={status}
          />

          <TimerControls
            status={status}
            onStart={start}
            onPause={pause}
            onResume={resume}
            onReset={reset}
          />
        </section>

        <footer className="relative z-10 flex w-full shrink-0 flex-col-reverse items-center gap-2 lg:flex-row lg:items-center lg:justify-center">
          <EnvironmentSwitcher
            activeEnvironment={environment}
            onSelectEnvironment={handleSelectEnvironment}
            isRunning={isRunning}
          />

          <SoundControl
            hasAudio={audio.hasAudio}
            hasOverlay={audio.hasOverlay}
            isPlaying={audio.isPlaying}
            isOverlayEnabled={settings.sound.midnightInsectsEnabled}
            overlayLabel={activeEnvConfig?.overlayAudioLabel}
            volume={audio.volume}
            error={audio.error}
            label={activeEnvConfig?.audioLabel}
            isRunning={isRunning}
            onToggle={audio.toggle}
            onToggleOverlay={handleToggleOverlay}
            onVolumeChange={handleVolumeChange}
          />
        </footer>
      </div>

      {isStatisticsView && (
        <StatisticsPage
          sessions={sessions}
          dailyGoalMinutes={focusCompanion.dailyGoalMinutes}
          timerStatus={status}
          timerFormattedTime={formattedTime}
          timerModeLabel={currentMode.label}
          isCompanionOpen={focusCompanion.isOpen}
          onBack={() => setActiveView('timer')}
        />
      )}

      {isSettingsView && (
        <SettingsPage
          settings={settings}
          activeEnvironment={environment}
          timerStatus={status}
          timerFormattedTime={formattedTime}
          timerModeLabel={currentMode.label}
          volume={audio.volume}
          dailyGoalMinutes={focusCompanion.dailyGoalMinutes}
          isCompanionOpen={focusCompanion.isOpen}
          onBack={() => setActiveView('timer')}
          onUpdateTimer={updateTimer}
          onResetTimerDefaults={resetTimerDefaults}
          onSelectDefaultEnvironment={handleSelectDefaultEnvironment}
          onVolumeChange={handleVolumeChange}
          onSetGoalHours={focusCompanion.setDailyGoalHours}
        />
      )}
    </main>
  )
}

export default App
