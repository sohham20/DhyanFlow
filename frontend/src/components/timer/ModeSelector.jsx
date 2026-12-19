import { TIMER_MODE_LIST } from '../../utils/timerConstants'

/**
 * Minimal, unboxed mode tabs for switching between Focus, Short Break, and Long Break.
 * Gently fades out while the timer is actively running to preserve distraction-free focus.
 */
export function ModeSelector({ activeMode, onSelectMode, isRunning }) {
  return (
    <div
      role="tablist"
      aria-label="Timer mode"
      inert={isRunning}
      className={`flex flex-wrap items-center justify-center gap-x-6 gap-y-1 sm:gap-x-8 transition-opacity duration-500 motion-reduce:transition-none ${
        isRunning ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {TIMER_MODE_LIST.map((mode) => {
        const isActive = mode.id === activeMode

        return (
          <button
            key={mode.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectMode(mode.id)}
            className={`relative py-1.5 text-xs sm:text-sm tracking-[0.14em] uppercase transition-colors duration-300 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-white/70 rounded-xs ${
              isActive
                ? 'text-white/95 font-normal'
                : 'text-white/45 hover:text-white/80 font-light'
            }`}
          >
            {mode.label}
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 bottom-0.5 h-px bg-white/80 transition-opacity duration-300 ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </button>
        )
      })}
    </div>
  )
}
