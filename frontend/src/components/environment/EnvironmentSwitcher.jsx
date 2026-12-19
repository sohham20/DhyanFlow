import { ENVIRONMENT_LIST } from '../../utils/environments'

/**
 * Minimal unboxed switcher tucked gently at the bottom to switch across all
 * environments (Plain, Snowfall, Rainfall, Midnight, Aurora Lights).
 * Fades away while the timer runs so only the scene and circular timer remain visible.
 */
export function EnvironmentSwitcher({
  activeEnvironment,
  onSelectEnvironment,
  isRunning,
}) {
  return (
    <nav
      aria-label="Background environment"
      inert={isRunning}
      className={`flex max-w-full flex-wrap items-center justify-center gap-x-5 gap-y-1 sm:gap-x-6 transition-opacity duration-500 motion-reduce:transition-none ${
        isRunning ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {ENVIRONMENT_LIST.map((env) => {
        const isActive = env.id === activeEnvironment

        return (
          <button
            key={env.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelectEnvironment(env.id)}
            className={`relative py-1.5 text-[0.6875rem] tracking-[0.22em] uppercase transition-colors duration-300 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-white/70 rounded-xs whitespace-nowrap ${
              isActive
                ? 'text-white/90 font-normal'
                : 'text-white/45 hover:text-white/80 font-light'
            }`}
          >
            {env.label}
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 bottom-0.5 h-px bg-white/70 transition-opacity duration-300 ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </button>
        )
      })}
    </nav>
  )
}
