import { Award, CalendarHeart, Hourglass, Sprout } from 'lucide-react'
import { formatDuration } from '../../utils/focusAnalytics'

/**
 * Subtle decorative botanical line-art accents unique to each reflection panel.
 * Purely atmospheric — never encodes fake progress or invented statistics.
 */
function InsightAccent({ variant, active }) {
  const stroke = active
    ? 'rgba(167, 243, 208, 0.22)'
    : 'rgba(244, 241, 234, 0.1)'

  if (variant === 'day') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 -right-2 h-24 w-24 opacity-80 transition-opacity duration-300 group-hover:opacity-100"
      >
        <path
          d="M28 76C34 52 50 32 76 20C74 48 56 68 28 76Z"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <path
          d="M28 76C42 60 56 44 72 26"
          stroke={stroke}
          strokeWidth="1"
          strokeDasharray="2 4"
        />
      </svg>
    )
  }

  if (variant === 'sessions') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 -right-3 h-24 w-24 opacity-75 transition-opacity duration-300 group-hover:opacity-100"
      >
        <circle cx="62" cy="34" r="14" stroke={stroke} strokeWidth="1.1" />
        <circle
          cx="62"
          cy="34"
          r="26"
          stroke={stroke}
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <circle cx="62" cy="34" r="38" stroke={stroke} strokeWidth="0.9" opacity="0.55" />
      </svg>
    )
  }

  if (variant === 'longest') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 -right-2 h-24 w-24 opacity-80 transition-opacity duration-300 group-hover:opacity-100"
      >
        <path
          d="M22 68C32 42 52 28 80 26"
          stroke={stroke}
          strokeWidth="1.2"
        />
        <path
          d="M34 74C46 52 62 40 82 38"
          stroke={stroke}
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <circle cx="79" cy="26" r="2.2" fill={stroke} />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -top-2 -right-2 h-24 w-24 opacity-80 transition-opacity duration-300 group-hover:opacity-100"
    >
      <path
        d="M16 44C32 32 48 56 64 42C72 35 78 32 86 30"
        stroke={stroke}
        strokeWidth="1.2"
      />
      <path
        d="M22 58C38 46 54 68 70 54C76 49 80 46 86 45"
        stroke={stroke}
        strokeWidth="1"
        strokeDasharray="2 4"
      />
    </svg>
  )
}

/**
 * Refined 2-column botanical Personal Insights showcase powered strictly
 * by real completed Focus sessions. Empty states feel calm and intentional
 * without displaying fake statistics or invented progress.
 */
export function InsightsSection({ insights, averageSessionSeconds }) {
  const { mostProductiveDay, totalCompletedSessions, longestSession } = insights

  const reflections = [
    {
      key: 'productive-day',
      variant: 'day',
      label: 'Most Productive Day',
      icon: CalendarHeart,
      badge: mostProductiveDay ? 'Peak day' : 'Awaiting first day',
      headline: mostProductiveDay
        ? `${mostProductiveDay.weekday}, ${mostProductiveDay.label}`
        : 'Still unfolding',
      metricNote: mostProductiveDay
        ? `${formatDuration(mostProductiveDay.totalSeconds)} across ${mostProductiveDay.sessionCount} ${mostProductiveDay.sessionCount === 1 ? 'session' : 'sessions'}`
        : null,
      narrative: mostProductiveDay
        ? 'Your highest total completed Focus time recorded so far.'
        : 'Finish a Focus round to reveal the day your focus flows deepest.',
      hasData: Boolean(mostProductiveDay),
    },
    {
      key: 'total-sessions',
      variant: 'sessions',
      label: 'Total Completed Sessions',
      icon: Sprout,
      badge: totalCompletedSessions > 0 ? 'All time' : 'Fresh start',
      headline:
        totalCompletedSessions === 0
          ? '0 sessions yet'
          : `${totalCompletedSessions} ${totalCompletedSessions === 1 ? 'session' : 'sessions'}`,
      metricNote:
        totalCompletedSessions > 0 ? 'Completed Focus rounds only' : null,
      narrative:
        totalCompletedSessions === 0
          ? 'Every completed Focus round is preserved permanently in your local history.'
          : 'Breaks, paused time, and reset sessions are never counted toward this total.',
      hasData: totalCompletedSessions > 0,
    },
    {
      key: 'longest-session',
      variant: 'longest',
      label: 'Longest Focus Session',
      icon: Award,
      badge: longestSession ? 'Personal best' : 'Unlocks soon',
      headline: longestSession
        ? formatDuration(longestSession.durationSeconds)
        : 'Waiting for first round',
      metricNote: longestSession ? `Completed on ${longestSession.label}` : null,
      narrative: longestSession
        ? 'Your longest single uninterrupted Focus session on record.'
        : 'Complete one Pomodoro Focus session to establish your personal benchmark.',
      hasData: Boolean(longestSession),
    },
    {
      key: 'average-duration',
      variant: 'average',
      label: 'Average Focus Duration',
      icon: Hourglass,
      badge: averageSessionSeconds !== null ? 'Active focus' : 'Not yet measured',
      headline:
        averageSessionSeconds !== null
          ? formatDuration(averageSessionSeconds)
          : 'No average yet',
      metricNote:
        averageSessionSeconds !== null ? 'Excluding paused time' : null,
      narrative:
        averageSessionSeconds !== null
          ? 'Your typical length across all completed Focus sessions.'
          : 'Calculated automatically once your first Focus round finishes.',
      hasData: averageSessionSeconds !== null,
    },
  ]

  return (
    <section
      aria-label="Personal insights"
      className="flex flex-col gap-5 sm:gap-6"
    >
      <div className="flex flex-col gap-1.5">
        <span className="text-[0.65rem] font-normal tracking-[0.26em] uppercase text-emerald-200/74">
          03 · Reflections
        </span>
        <h2 className="stats-editorial-title text-[1.6rem] sm:text-[1.9rem] font-normal leading-tight text-[#f5f2ea]">
          Personal Insights
        </h2>
        <p className="text-[0.8125rem] font-light text-white/50">
          Quiet observations drawn exclusively from your recorded Focus sessions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5">
        {reflections.map((item) => {
          const Icon = item.icon
          return (
            <article
              key={item.key}
              className={`group relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border p-5 sm:p-6 transition-all duration-300 ${
                item.hasData
                  ? 'border-emerald-200/18 bg-[linear-gradient(155deg,rgba(167,243,208,0.065)_0%,rgba(244,241,234,0.025)_48%,rgba(255,255,255,0.012)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_30px_rgba(0,0,0,0.22)] hover:border-emerald-200/32'
                  : 'border-white/[0.085] bg-[linear-gradient(155deg,rgba(244,241,234,0.035)_0%,rgba(167,243,208,0.014)_58%,rgba(255,255,255,0.008)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_24px_rgba(0,0,0,0.18)] hover:border-white/[0.15]'
              }`}
            >
              {/* Soft organic corner glow */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full blur-2xl transition-opacity duration-300 ${
                  item.hasData
                    ? 'bg-[radial-gradient(circle,rgba(110,231,183,0.18)_0%,transparent_72%)] opacity-85'
                    : 'bg-[radial-gradient(circle,rgba(167,243,208,0.08)_0%,transparent_72%)] opacity-70 group-hover:opacity-100'
                }`}
              />

              <InsightAccent variant={item.variant} active={item.hasData} />

              {/* Header: icon medallion + label + status chip */}
              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 transition-colors duration-300 ${
                      item.hasData
                        ? 'bg-emerald-200/[0.12] ring-emerald-200/26 text-emerald-200/92'
                        : 'bg-white/[0.04] ring-white/[0.1] text-emerald-200/65'
                    }`}
                  >
                    <Icon className="h-4 w-4 stroke-[1.6]" aria-hidden="true" />
                  </span>
                  <span className="text-[0.66rem] font-normal tracking-[0.17em] uppercase text-white/58">
                    {item.label}
                  </span>
                </div>

                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[0.6rem] font-normal tracking-[0.1em] uppercase ${
                    item.hasData
                      ? 'border-emerald-200/24 bg-emerald-200/[0.1] text-emerald-100/90'
                      : 'border-white/[0.09] bg-white/[0.03] text-white/40'
                  }`}
                >
                  {item.badge}
                </span>
              </div>

              {/* Prominent serif value + optional factual sub-metric */}
              <div className="relative flex flex-col gap-1.5">
                <p
                  className={`stats-editorial-title text-[1.65rem] sm:text-[1.95rem] leading-[1.12] font-normal tracking-[-0.015em] tabular-nums ${
                    item.hasData
                      ? 'text-[#f5f2ea]'
                      : 'italic text-[#f5f2ea]/58'
                  }`}
                >
                  {item.headline}
                </p>

                {item.metricNote ? (
                  <span className="text-[0.74rem] tabular-nums font-light text-emerald-200/78">
                    {item.metricNote}
                  </span>
                ) : (
                  <div
                    aria-hidden="true"
                    className="mt-0.5 flex items-center gap-2"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-200/35" />
                    <span className="h-px w-16 bg-[linear-gradient(90deg,rgba(167,243,208,0.28),transparent)]" />
                  </div>
                )}
              </div>

              {/* Calm narrative footer */}
              <p className="relative max-w-md border-t border-white/[0.07] pt-3 text-[0.77rem] leading-relaxed font-light text-white/48">
                {item.narrative}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
