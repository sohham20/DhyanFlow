import { useState } from 'react'
import { EnvironmentBackground } from './components/environment/EnvironmentBackground'
import { EnvironmentSwitcher } from './components/environment/EnvironmentSwitcher'
import { SoundControl } from './components/environment/SoundControl'
import { FocusCompanion } from './components/focus-companion/FocusCompanion'
import { ModeSelector } from './components/timer/ModeSelector'
import { TimerControls } from './components/timer/TimerControls'
import { TimerRing } from './components/timer/TimerRing'
import { useAmbientAudio } from './hooks/useAmbientAudio'
import { useFocusCompanion } from './hooks/useFocusCompanion'
import { usePomodoroTimer } from './hooks/usePomodoroTimer'
import { DEFAULT_ENVIRONMENT, ENVIRONMENTS } from './utils/environments'

function App() {
  const [environment, setEnvironment] = useState(DEFAULT_ENVIRONMENT)
  const activeEnvConfig = ENVIRONMENTS[environment]
  const focusCompanion = useFocusCompanion()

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
  } = usePomodoroTimer()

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
        completedFocusMinutes={focusCompanion.completedFocusMinutes}
        goalProgressPercent={focusCompanion.goalProgressPercent}
        onSetGoalHours={focusCompanion.setDailyGoalHours}
      />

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
    </main>
  )
}

export default App
