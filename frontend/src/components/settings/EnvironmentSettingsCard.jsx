import { Check, Compass } from 'lucide-react'
import { ENVIRONMENT_LIST, ENVIRONMENTS } from '../../utils/environments'
import { SettingsSection } from './SettingsSection'

/**
 * Environment Sanctuary selector restoring DhyanFlow's authentic miniature
 * photography previews with subtle hover elevation and clear selection cues.
 */
export function EnvironmentSettingsCard({
  defaultEnvironment,
  activeEnvironment,
  onSelectDefaultEnvironment,
}) {
  const currentLabel = ENVIRONMENTS[defaultEnvironment]?.label ?? 'Snowfall'

  return (
    <SettingsSection
      title="Environment Sanctuary"
      subtitle={`Choose your default nature scene — ${currentLabel} opens automatically on launch.`}
      icon={Compass}
    >
      <div
        role="radiogroup"
        aria-label="Default environment"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 2xl:grid-cols-5"
      >
        {ENVIRONMENT_LIST.map((env) => {
          const isSelected = env.id === defaultEnvironment
          const isLive = env.id === activeEnvironment

          return (
            <button
              key={env.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectDefaultEnvironment(env.id)}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-200 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80 ${
                isSelected
                  ? 'border-emerald-200/54 ring-1 ring-emerald-200/24 shadow-[0_8px_22px_rgba(0,0,0,0.3)]'
                  : 'border-white/10 hover:border-white/28'
              }`}
            >
              <div className="relative h-16 xl:h-20 w-full overflow-hidden bg-[#0b1116]">
                {env.imageSrc ? (
                  <img
                    src={env.imageSrc}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                  />
                ) : (
                  <div className="h-full w-full bg-[radial-gradient(circle_at_35%_25%,rgba(44,62,80,0.72),rgba(11,15,20,1))]" />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.06)_0%,rgba(6,10,14,0.68)_100%)]"
                />

                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-200/94 text-[#061810] shadow-sm"
                  >
                    <Check className="h-3 w-3 stroke-[2.8]" />
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-1 bg-white/[0.032] px-2.5 py-2">
                <span
                  className={`truncate text-[0.72rem] font-normal ${
                    isSelected ? 'text-[#f5f2ea]' : 'text-white/70'
                  }`}
                >
                  {env.label}
                </span>
                {isLive && (
                  <span className="shrink-0 text-[0.55rem] tracking-[0.12em] uppercase text-emerald-200/76">
                    Live
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>

      <p className="mt-auto border-t border-white/[0.08] pt-3.5 text-[0.7rem] font-light text-white/40">
        Selecting a scene updates both your live backdrop and saved default.
      </p>
    </SettingsSection>
  )
}
