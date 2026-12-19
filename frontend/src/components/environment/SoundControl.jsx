import { Volume2, VolumeX } from 'lucide-react'

/**
 * Minimal unboxed ambient audio control with play/pause toggle and native volume slider.
 * Fades softly during active focus sessions so the timer and forest remain uncluttered.
 */
export function SoundControl({
  hasAudio,
  hasOverlay = false,
  isPlaying,
  isOverlayEnabled = true,
  overlayLabel = 'Insects',
  volume,
  error,
  label = 'Ambient sound',
  isRunning,
  onToggle,
  onToggleOverlay,
  onVolumeChange,
}) {
  if (!hasAudio) return null

  const volumePercent = Math.round(volume * 100)
  const Icon = isPlaying && volumePercent > 0 ? Volume2 : VolumeX

  return (
    <div
      className={`flex items-center justify-center gap-2.5 lg:absolute lg:right-0 lg:bottom-1/2 lg:translate-y-1/2 transition-opacity duration-500 motion-reduce:transition-none ${
        isRunning
          ? 'opacity-25 hover:opacity-100 focus-within:opacity-100'
          : 'opacity-85 hover:opacity-100'
      }`}
    >
      {error && (
        <span
          role="status"
          className="text-[0.625rem] tracking-[0.14em] uppercase text-white/55 font-light"
        >
          {error}
        </span>
      )}

      {hasOverlay && (
        <button
          type="button"
          onClick={onToggleOverlay}
          aria-pressed={isOverlayEnabled}
          aria-label={
            isOverlayEnabled
              ? `Mute ${overlayLabel.toLowerCase()} layer`
              : `Enable ${overlayLabel.toLowerCase()} layer`
          }
          title={
            isOverlayEnabled
              ? `Mute ${overlayLabel.toLowerCase()}`
              : `Enable ${overlayLabel.toLowerCase()}`
          }
          className={`relative mr-1 px-1 py-1.5 text-[0.625rem] tracking-[0.18em] uppercase transition-colors duration-300 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-white/75 rounded-xs ${
            isOverlayEnabled
              ? 'text-white/85 font-normal'
              : 'text-white/35 hover:text-white/65 font-light'
          }`}
        >
          {overlayLabel}
          <span
            aria-hidden="true"
            className={`absolute left-1 right-1 bottom-0.5 h-px bg-white/65 transition-opacity duration-300 ${
              isOverlayEnabled ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </button>
      )}

      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? `Pause ${label}` : `Play ${label}`}
        title={isPlaying ? `Pause ${label}` : `Play ${label}`}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-300 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/75 ${
          isPlaying
            ? 'text-white/95 hover:text-white'
            : 'text-white/55 hover:text-white/90'
        }`}
      >
        <Icon className="h-4 w-4 stroke-[1.6]" aria-hidden="true" />
      </button>

      <label htmlFor="ambient-volume" className="sr-only">
        Ambient sound volume
      </label>
      <input
        id="ambient-volume"
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        aria-valuetext={`${volumePercent}%`}
        onChange={(event) => onVolumeChange(event.target.value)}
        style={{ '--slider-progress': `${volumePercent}%` }}
        className="ambient-slider w-16 sm:w-20"
      />

      <span
        aria-hidden="true"
        className="hidden sm:inline-block w-7 text-right text-[0.625rem] tabular-nums tracking-[0.08em] text-white/50 font-light select-none"
      >
        {volumePercent}%
      </span>
    </div>
  )
}
