import { Award, CalendarHeart, Hourglass, Sprout } from 'lucide-react'
import { formatDuration } from '../../utils/focusAnalytics'

/**
 * Editorial personal insights grid using open typography and delicate top hairlines
 * instead of ordinary boxed dashboard widgets. Powered strictly by real session data.
 */
export function InsightsSection({ insights, averageSessionSeconds }) {
  const { mostProductiveDay, totalCompletedSessions, longestSession } = insights

  const reflections = [
    {
      key: 'productive-day',
      label: 'Most Productive Day',
      icon: CalendarHeart,
      headline: mostProductiveDay
        ? `${mostProductiveDay.weekday}, ${mostProductiveDay.label}`
        : 'Still unfolding',
      narrative: mostProductiveDay
        ? `Your deepest rhythm reached ${formatDuration(mostProductiveDay.totalSeconds)} across ${mostProductiveDay.sessionCount} completed ${mostProductiveDay.sessionCount === 1 ? 'session' : 'sessions'}.`
        : 'Once you finish Focus sessions, the day with your highest total time will be highlighted here.',
      muted: !mostProductiveDay,
    },
    {
      key: 'total-sessions',
      label: 'Total Completed Sessions',
      icon: Sprout,
      headline:
        totalCompletedSessions === 0
          ? '0 sessions yet'
          : `${totalCompletedSessions} ${totalCompletedSessions === 1 ? 'session' : 'sessions'}`,
      narrative:
        totalCompletedSessions === 0
          ? 'Every calm round you complete becomes a permanent part of your local focus history.'
          : 'Fully completed Pomodoro Focus rounds only — breaks and interrupted sessions are excluded.',
      muted: totalCompletedSessions === 0,
    },
    {
      key: 'longest-session',
      label: 'Longest Focus Session',
      icon: Award,
      headline: longestSession
        ? formatDuration(longestSession.durationSeconds)
        : 'Waiting for first round',
      narrative: longestSession
        ? `An uninterrupted round completed on ${longestSession.label}.`
        : 'Complete a Focus session to establish your personal benchmark.',
      muted: !longestSession,
    },
    {
      key: 'average-duration',
      label: 'Average Focus Duration',
      icon: Hourglass,
      headline:
        averageSessionSeconds !== null
          ? formatDuration(averageSessionSeconds)
          : 'No average yet',
      narrative:
        averageSessionSeconds !== null
          ? 'Your typical completed Focus session length, with paused time excluded.'
          : 'Calculated automatically once you have completed at least one Focus session.',
      muted: averageSessionSeconds === null,
    },
  ]

  return (
    <section
      aria-label="Personal insights"
      className="flex flex-col gap-7"
    >
      <div className="flex flex-col gap-1.5">
        <span className="text-[0.65rem] font-normal tracking-[0.26em] uppercase text-emerald-200/72">
          03 · Reflections
        </span>
        <h2 className="stats-editorial-title text-[1.6rem] sm:text-[1.9rem] font-normal leading-tight text-[#f5f2ea]">
          Personal Insights
        </h2>
        <p className="text-[0.8125rem] font-light text-white/50">
          Quiet observations drawn exclusively from your recorded Focus sessions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
        {reflections.map((item) => {
          const Icon = item.icon
          return (
            <article
              key={item.key}
              className="flex flex-col gap-3 border-t border-white/[0.1] pt-5"
            >
              <div className="flex items-center gap-2 text-emerald-200/75">
                <Icon className="h-3.5 w-3.5 stroke-[1.65]" aria-hidden="true" />
                <span className="text-[0.65rem] font-normal tracking-[0.18em] uppercase text-white/50">
                  {item.label}
                </span>
              </div>
              <p
                className={`stats-editorial-title text-[1.45rem] sm:text-[1.65rem] leading-snug font-normal ${
                  item.muted ? 'text-white/44' : 'text-[#f5f2ea]'
                }`}
              >
                {item.headline}
              </p>
              <p className="max-w-md text-[0.8125rem] leading-relaxed font-light text-white/48">
                {item.narrative}
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
