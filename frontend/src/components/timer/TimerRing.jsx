const RING_SIZE = 320
const STROKE_WIDTH = 2
const TRACK_STROKE_WIDTH = 1.25
const CENTER = RING_SIZE / 2
const RADIUS = CENTER - STROKE_WIDTH * 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const STATUS_LABELS = {
  idle: 'Ready',
  running: '',
  paused: 'Paused',
  completed: 'Complete',
}

/**
 * Transparent circular countdown timer with a thin SVG progress ring.
 * Uses a visually hidden native <progress> element for accessible progress reporting.
 */
export function TimerRing({ formattedTime, progress, modeLabel, status }) {
  const safeProgress = Math.min(1, Math.max(0, progress))
  const percentComplete = Math.round(safeProgress * 100)
  // Start full at 0% elapsed and smoothly drain the ring toward 100% elapsed.
  const strokeDashoffset = CIRCUMFERENCE * safeProgress
  const statusText = STATUS_LABELS[status] || ''
  const accessibleLabel = `${modeLabel} timer progress`
  const accessibleText = `${modeLabel}: ${formattedTime} remaining${
    statusText ? `, ${statusText}` : ''
  }`

  return (
    <div className="relative grid place-items-center w-[min(78vw,48dvh,21rem)] h-[min(78vw,48dvh,21rem)] sm:w-[min(82vw,52dvh,22.5rem)] sm:h-[min(82vw,52dvh,22.5rem)] [@media(max-height:500px)]:w-[min(78vw,43dvh)] [@media(max-height:500px)]:h-[min(78vw,43dvh)] select-none">
      {/* Semantic progress source of truth for screen readers */}
      <progress
        value={percentComplete}
        max={100}
        aria-label={accessibleLabel}
        aria-valuetext={accessibleText}
        className="sr-only"
      />

      {/* Decorative SVG ring rotated -90deg so the countdown starts at 12 o'clock */}
      <svg
        viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
        className="w-full h-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={TRACK_STROKE_WIDTH}
          className="text-white/14"
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          className="text-white/90 transition-[stroke-dashoffset] duration-200 ease-linear motion-reduce:transition-none"
        />
      </svg>

      {/* Centered countdown digits floating inside the transparent circle */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col items-center justify-center text-center"
      >
        <span className="text-[clamp(2.35rem,min(14vw,11dvh),4.75rem)] leading-none font-extralight tracking-[0.04em] tabular-nums text-white/95">
          {formattedTime}
        </span>

        <span className="mt-3 sm:mt-4 [@media(max-height:500px)]:mt-1.5 h-4 text-[0.6875rem] tracking-[0.22em] uppercase text-white/50 font-light">
          {statusText || modeLabel}
        </span>
      </div>
    </div>
  )
}
