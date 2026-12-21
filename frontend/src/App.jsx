import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { EnvironmentBackground } from './components/environment/EnvironmentBackground'
import { EnvironmentSwitcher } from './components/environment/EnvironmentSwitcher'
import { SoundControl } from './components/environment/SoundControl'
import { FocusCompanion } from './components/focus-companion/FocusCompanion'
import { StatisticsPage } from './components/statistics/StatisticsPage'
import { ModeSelector } from './components/timer/ModeSelector'
import { TimerControls } from './components/timer/TimerControls'
import { TimerRing } from './components/timer/TimerRing'
import { useAmbientAudio } from './hooks/useAmbientAudio'
import { useFocusCompanion } from './hooks/useFocusCompanion'
import { useFocusSessions } from './hooks/useFocusSessions'
import { usePomodoroTimer } from './hooks/usePomodoroTimer'
import { DEFAULT_ENVIRONMENT, ENVIRONMENTS } from './utils/environments'
import { getLocalDateKey } from './utils/focusSessionStorage'

function App() {
  const [environment, setEnvironment] = useState(DEFAULT_ENVIRONMENT)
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

  const audio = useAmbientAudio(activeEnvConfig?.audioSrc, undefined, {
    overlaySrc: activeEnvConfig?.overlayAudioSrc,
    overlayMix: activeEnvConfig?.overlayAudioMix,
  })

  const handleSelectEnvironment = (nextEnvironment) => {
    if (nextEnvironment === environment) return
    audio.stop()
    setEnvironment(nextEnvironment)
  }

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
  })

  const isStatisticsView = activeView === 'statistics'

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

      {/* Subtle Statistics entry point — unobtrusive & never overlaps header or orb */}
      {!isStatisticsView && (
        <button
          type="button"
          onClick={() => setActiveView('statistics')}
          aria-label="Open Focus Statistics"
          title="Focus Statistics"
          className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-20 inline-flex h-10 items-center gap-2 rounded-full border border-white/14 bg-white/[0.06] px-3 sm:px-3.5 text-[0.6875rem] font-light tracking-[0.16em] uppercase text-white/80 backdrop-blur-md transition-all duration-300 cursor-pointer hover:border-emerald-200/38 hover:bg-emerald-200/[0.12] hover:text-white hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80 motion-reduce:transition-none ${
            isRunning ? 'opacity-28' : 'opacity-78'
          }`}
        >
          <BarChart3
            className="h-3.5 w-3.5 shrink-0 stroke-[1.7] text-emerald-200/85"
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Stats</span>
        </button>
      )}

      {/* Keep timer UI mounted in background when viewing Statistics */}
      <div className={isStatisticsView ? 'hidden' : 'contents'}>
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
            isOverlayEnabled={audio.isOverlayEnabled}
            overlayLabel={activeEnvConfig?.overlayAudioLabel}
            volume={audio.volume}
            error={audio.error}
            label={activeEnvConfig?.audioLabel}
            isRunning={isRunning}
            onToggle={audio.toggle}
            onToggleOverlay={audio.toggleOverlay}
            onVolumeChange={audio.setVolume}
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
    </main>
  )
}

export default App
