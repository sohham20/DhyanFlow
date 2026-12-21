import { useState } from 'react'
import { Leaf } from 'lucide-react'
import { formatDuration } from '../../utils/focusAnalytics'
import { FocusBarChart } from './FocusBarChart'
import { SessionsChart } from './SessionsChart'
import {
  formatClockTime,
  getEnvironmentLabel,
  getTodaySessions,
} from './journeyViewHelpers'

/**
 * Unified daily & weekly focus activity section:
 * begins with today's chronological Focus timeline, flows into the weekly bar
 * rhythm, and offers a calm Daily / Weekly / Monthly sessions trend underneath.
 */
export function DailyWeeklyActivity({
  sessions,
  dailyWeekSeries,
  weekRangeLabel,
  sessionsOverTime,
}) {
  const [showTrend, setShowTrend] = useState(true)
  const todaySessions = getTodaySessions(sessions)

  return (
    <section
      aria-label="Daily and weekly focus activity"
      className="flex flex-col gap-8"
    >
      {/* Chapter header */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[0.65rem] font-normal tracking-[0.26em] uppercase text-emerald-200/72">
          01 · Rhythm
        </span>
        <h2 className="stats-editorial-title text-[1.6rem] sm:text-[1.9rem] font-normal leading-tight text-[#f5f2ea]">
          Daily &amp; Weekly Activity
        </h2>
        <p className="text-[0.8125rem] font-light text-white/50">
          Today&rsquo;s completed focus rounds unfolding into your weekly cadence.
        </p>
      </div>

      {/* Part 1 — Today's focus breakdown */}
      <div className="flex flex-col gap-4 rounded-3xl border border-white/[0.08] bg-[linear-gradient(155deg,rgba(244,241,234,0.03)_0%,rgba(255,255,255,0.01)_100%)] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[0.75rem] font-normal tracking-[0.16em] uppercase text-white/82">
            Today&rsquo;s Breakdown
          </h3>
          <span className="text-[0.7rem] tabular-nums font-light text-emerald-200/72">
            {todaySessions.length}{' '}
            {todaySessions.length === 1 ? 'session' : 'sessions'}
          </span>
        </div>

        {todaySessions.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-4">
            <Leaf
              className="h-4 w-4 shrink-0 stroke-[1.6] text-emerald-200/55"
              aria-hidden="true"
            />
            <p className="text-[0.78rem] leading-relaxed font-light text-white/48">
              No completed Focus sessions today yet. Once a round finishes, its
              exact time window and duration will appear here.
            </p>
          </div>
        ) : (
          <ol className="relative flex flex-col gap-2.5 pl-4 before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-[linear-gradient(180deg,rgba(167,243,208,0.4),rgba(167,243,208,0.08))]">
            {todaySessions.map((session) => (
              <li
                key={session.id}
                className="relative flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3 text-[0.78rem]"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[15px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-emerald-200/85 ring-3 ring-[#081210]"
                />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                  <span className="tabular-nums font-light text-[#f5f2ea]/88">
                    {formatClockTime(session.startedAt)} –{' '}
                    {formatClockTime(session.completedAt)}
                  </span>
                  <span className="text-[0.68rem] font-light text-white/42">
                    {getEnvironmentLabel(session.environment)}
                  </span>
                </div>
                <span className="rounded-full border border-emerald-200/20 bg-emerald-200/[0.08] px-2.5 py-0.5 text-[0.68rem] tabular-nums text-emerald-100/90">
                  {formatDuration(session.durationSeconds)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Part 2 — Weekly Activity Bar Chart */}
      <FocusBarChart
        title="This Week"
        subtitle={weekRangeLabel}
        data={dailyWeekSeries}
        gradientId="journeyWeeklyBar"
        emptyMessage="Complete a Focus session this week to watch your daily rhythm grow."
      />

      {/* Part 3 — Completed Sessions Over Time (continuous open view) */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => setShowTrend((prev) => !prev)}
            aria-expanded={showTrend}
            className="text-[0.65rem] tracking-[0.16em] uppercase text-white/42 transition-colors duration-200 cursor-pointer hover:text-emerald-200/80 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
          >
            {showTrend ? 'Hide session trend' : 'Show session trend'}
          </button>
        </div>

        {showTrend && <SessionsChart sessionsOverTime={sessionsOverTime} />}
      </div>
    </section>
  )
}
