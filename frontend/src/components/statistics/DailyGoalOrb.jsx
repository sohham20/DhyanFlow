import { Flower2, Sprout } from 'lucide-react'
import { formatDuration } from '../../utils/focusAnalytics'

/**
 * Organic circular daily-goal visualization for the Statistics hero.
 * Layers a whisper-soft sage halo, delicate botanical tick ring, and gradient
 * progress arc around today's live focus time and completed session count.
 */
export function DailyGoalOrb({
  todayFocusSeconds,
  todaySessionsCount,
  dailyGoal,
}) {
  const size = 248
  const center = size / 2
  const outerRadius = 104
  const innerRadius = 90
  const circumference = 2 * Math.PI * outerRadius
  const clampedPercent = Math.min(100, Math.max(0, dailyGoal.percent))
  const strokeDashoffset = circumference * (1 - clampedPercent / 100)

  const goalMet = dailyGoal.isMet
  const EmblemIcon = goalMet ? Flower2 : Sprout

  return (
    <div className="relative flex items-center justify-center">
      {/* Layered organic atmospheric halo */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-4 rounded-full blur-2xl transition-opacity duration-700 ${
          todayFocusSeconds > 0
            ? 'bg-[radial-gradient(circle,rgba(110,231,183,0.2)_0%,rgba(52,211,153,0.06)_52%,transparent_76%)] opacity-90'
            : 'bg-[radial-gradient(circle,rgba(167,243,208,0.1)_0%,rgba(244,241,234,0.02)_56%,transparent_76%)] opacity-75'
        }`}
      />

      <div className="relative h-[228px] w-[228px] sm:h-[248px] sm:w-[248px]">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`Daily focus goal: ${formatDuration(todayFocusSeconds)} of ${formatDuration(dailyGoal.goalMinutes * 60)}, ${clampedPercent} percent complete, ${todaySessionsCount} ${todaySessionsCount === 1 ? 'session' : 'sessions'} today`}
        >
          <defs>
            <linearGradient
              id="goalOrbArcGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#f4f1ea" stopOpacity="0.92" />
              <stop offset="45%" stopColor="#bbf7d0" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.92" />
            </linearGradient>
          </defs>

          {/* Subtle frosted inner disc */}
          <circle
            cx={center}
            cy={center}
            r={innerRadius - 4}
            fill="rgba(10, 20, 17, 0.42)"
            stroke="rgba(244, 241, 234, 0.06)"
            strokeWidth="1"
          />

          {/* Delicate dashed inner botanical ring */}
          <circle
            cx={center}
            cy={center}
            r={innerRadius}
            fill="none"
            stroke="rgba(167, 243, 208, 0.14)"
            strokeWidth="1"
            strokeDasharray="2 7"
          />

          {/* Outer track */}
          <circle
            cx={center}
            cy={center}
            r={outerRadius}
            fill="none"
            stroke="rgba(244, 241, 234, 0.1)"
            strokeWidth="4"
          />

          {/* Progress arc */}
          <circle
            cx={center}
            cy={center}
            r={outerRadius}
            fill="none"
            stroke="url(#goalOrbArcGradient)"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none"
          />
        </svg>

        {/* Centered typographic readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          <span className="mb-1.5 inline-flex items-center gap-1.5 text-[0.625rem] font-normal tracking-[0.2em] uppercase text-emerald-200/78">
            <EmblemIcon className="h-3.5 w-3.5 stroke-[1.65]" aria-hidden="true" />
            <span>{goalMet ? 'Goal reached' : 'Today'}</span>
          </span>

          <span className="stats-editorial-title text-[2.25rem] sm:text-[2.5rem] leading-none font-normal tabular-nums tracking-[-0.02em] text-[#f5f2ea]">
            {formatDuration(todayFocusSeconds)}
          </span>

          <div className="my-2.5 h-px w-12 bg-[linear-gradient(90deg,transparent,rgba(244,241,234,0.28),transparent)]" />

          <span className="text-[0.72rem] tabular-nums font-light text-white/62">
            {todaySessionsCount}{' '}
            {todaySessionsCount === 1 ? 'session' : 'sessions'} ·{' '}
            <span className="text-emerald-200/88">{clampedPercent}%</span>
          </span>
          <span className="mt-0.5 text-[0.65rem] tabular-nums font-light text-white/40">
            of {formatDuration(dailyGoal.goalMinutes * 60)} goal
          </span>
        </div>
      </div>
    </div>
  )
}
