import { Pause, Play, RotateCcw } from 'lucide-react'

/**
 * Minimal unboxed controls for Start, Pause, Resume, and Reset.
 * Softly dims while running so the circular timer stays the visual focal point.
 */
export function TimerControls({
  status,
  onStart,
  onPause,
  onResume,
  onReset,
}) {
  const isRunning = status === 'running'
  const isPaused = status === 'paused'
  const isCompleted = status === 'completed'

  const primaryAction = isRunning
    ? { label: 'Pause timer', text: 'Pause', icon: Pause, handler: onPause }
    : isPaused
      ? { label: 'Resume timer', text: 'Resume', icon: Play, handler: onResume }
      : isCompleted
        ? { label: 'Restart timer', text: 'Restart', icon: Play, handler: onStart }
        : { label: 'Start timer', text: 'Start', icon: Play, handler: onStart }

  const PrimaryIcon = primaryAction.icon

  return (
    <div
      className={`flex items-center justify-center gap-5 transition-opacity duration-500 motion-reduce:transition-none ${
        isRunning ? 'opacity-35 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'
      }`}
    >
      <button
        type="button"
        onClick={primaryAction.handler}
        aria-label={primaryAction.label}
        className="group inline-flex items-center gap-2.5 px-7 py-2.5 rounded-full border border-white/25 text-white/90 text-xs sm:text-sm tracking-[0.18em] uppercase font-light transition-all duration-300 cursor-pointer hover:border-white/55 hover:text-white active:scale-97 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-white/75"
      >
        <PrimaryIcon
          className="w-3.5 h-3.5 stroke-[1.75] transition-transform duration-300 group-hover:scale-105"
          aria-hidden="true"
        />
        <span>{primaryAction.text}</span>
      </button>

      {status !== 'idle' && (
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          title="Reset timer"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-transparent text-white/45 transition-all duration-300 cursor-pointer hover:text-white/90 hover:border-white/25 active:scale-95 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-white/75"
        >
          <RotateCcw className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
