import { useEffect, useMemo } from 'react'
import { ArrowLeft, Leaf } from 'lucide-react'
import { computeFocusStatistics } from '../../utils/focusAnalytics'
import { DailyGoalOrb } from './DailyGoalOrb'
import { DailyWeeklyActivity } from './DailyWeeklyActivity'
import { FocusOverviewStrip } from './FocusOverviewStrip'
import { InsightsSection } from './InsightsSection'
import { MonthlyHeatmap } from './MonthlyHeatmap'
import { RevealSection } from './RevealSection'
import { getAllTimeFocusSeconds } from './journeyViewHelpers'

/**
 * Editorial, continuous-scrolling "Your Focus Journey" experience for DhyanFlow.
 * Floats serenely above the active nature environment while preserving live timer,
 * ambient audio, and Focus Companion state without interruption.
 */
export function StatisticsPage({
  sessions,
  dailyGoalMinutes,
  timerStatus,
  timerFormattedTime,
  timerModeLabel,
  onBack,
  isCompanionOpen,
}) {
  const stats = useMemo(
    () => computeFocusStatistics(sessions, { dailyGoalMinutes }),
    [dailyGoalMinutes, sessions]
  )
  const allTimeFocusSeconds = useMemo(
    () => getAllTimeFocusSeconds(sessions),
    [sessions]
  )

  // Allow Escape to return to the timer when Focus Companion is closed.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isCompanionOpen) {
        onBack()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isCompanionOpen, onBack])

  const { overview, charts, insights } = stats
  const isEmpty = insights.totalCompletedSessions === 0
  const showLiveTimerPill =
    timerStatus === 'running' || timerStatus === 'paused'

  const heroSubtitle = isEmpty
    ? 'A calm journal of your deep work. Complete a Pomodoro Focus session to begin charting your rhythm — breaks and paused time are never counted.'
    : insights.dailyGoal.isMet
      ? 'You reached today’s focus intention. Take a breath and enjoy the stillness you earned.'
      : overview.todaySessionsCount > 0
        ? 'Every completed round adds quietly to your momentum. Here is how your focus has unfolded.'
        : 'A fresh day waits ahead. Your past focus history is preserved below whenever you are ready to continue.'

  return (
    <div
      role="region"
      aria-label="Your Focus Journey"
      className="fixed inset-0 z-20 overflow-y-auto companion-scroll bg-[radial-gradient(circle_at_72%_12%,rgba(28,62,48,0.46)_0%,rgba(8,14,18,0.82)_44%,rgba(6,10,13,0.92)_100%)] backdrop-blur-2xl"
    >
      {/* Subtle organic botanical light veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_18%_68%,rgba(167,243,208,0.045)_0%,transparent_55%)]"
      />

      <div className="relative mx-auto flex min-h-full w-full md:w-[88%] max-w-[1680px] flex-col gap-16 px-5 pt-5 pb-16 sm:px-8 sm:pt-7 sm:gap-20 md:px-12 xl:px-10">
        {/* Top bar — right-offset aware on mobile so Focus Orb at top-left never overlaps */}
        <header className="flex flex-wrap items-center justify-between gap-3 pl-14 md:pl-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-2 text-[0.68rem] font-normal tracking-[0.16em] uppercase text-[#f5f2ea]/85 transition-all duration-200 cursor-pointer hover:border-emerald-200/38 hover:bg-emerald-200/[0.1] hover:text-white active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
          >
            <ArrowLeft className="h-3.5 w-3.5 stroke-[1.8]" aria-hidden="true" />
            <span>Back to Timer</span>
          </button>

          {showLiveTimerPill && (
            <button
              type="button"
              onClick={onBack}
              aria-label={`Return to active ${timerModeLabel} timer at ${timerFormattedTime}`}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200/28 bg-emerald-200/[0.09] px-3.5 py-1.5 text-[0.7rem] tabular-nums font-light text-emerald-100 transition-colors duration-200 cursor-pointer hover:border-emerald-200/48 hover:bg-emerald-200/[0.15] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  timerStatus === 'running'
                    ? 'bg-emerald-300 animate-pulse motion-reduce:animate-none'
                    : 'bg-amber-200/80'
                }`}
              />
              <span className="tracking-[0.06em]">{timerFormattedTime}</span>
              <span className="text-[0.6rem] uppercase tracking-[0.12em] text-emerald-200/65">
                {timerStatus === 'paused' ? 'Paused' : timerModeLabel}
              </span>
            </button>
          )}
        </header>

        {/* A. Statistics Hero */}
        <section
          aria-label="Daily focus hero"
          className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-8 xl:gap-12"
        >
          <div className="flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-2 text-[0.65rem] font-normal tracking-[0.28em] uppercase text-emerald-200/74">
              <Leaf className="h-3.5 w-3.5 stroke-[1.6]" aria-hidden="true" />
              <span>DhyanFlow · Focus Journal</span>
            </span>

            <h1 className="stats-editorial-title text-[2.45rem] sm:text-[3.2rem] lg:text-[3.6rem] leading-[1.06] font-normal tracking-[-0.02em] text-[#f5f2ea]">
              Your Focus <span className="italic text-emerald-200/88">Journey</span>
            </h1>

            <p className="max-w-lg text-[0.9rem] leading-relaxed font-light text-white/56">
              {heroSubtitle}
            </p>

            {isEmpty && (
              <button
                type="button"
                onClick={onBack}
                className="mt-1 inline-flex items-center gap-2 rounded-full border border-emerald-200/32 bg-emerald-200/[0.12] px-5 py-2.5 text-[0.6875rem] font-normal tracking-[0.18em] uppercase text-emerald-50 transition-all duration-200 cursor-pointer hover:border-emerald-200/55 hover:bg-emerald-200/[0.2] hover:text-white active:scale-[0.98] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
              >
                <span>Start your first session</span>
              </button>
            )}
          </div>

          <div className="flex justify-center md:justify-end">
            <DailyGoalOrb
              todayFocusSeconds={overview.todayFocusSeconds}
              todaySessionsCount={overview.todaySessionsCount}
              dailyGoal={insights.dailyGoal}
            />
          </div>
        </section>

        {/* B. Connected Editorial Focus Overview */}
        <RevealSection>
          <FocusOverviewStrip
            allTimeFocusSeconds={allTimeFocusSeconds}
            totalCompletedSessions={insights.totalCompletedSessions}
            averageSessionSeconds={overview.averageSessionSeconds}
            longestSession={insights.longestSession}
          />
        </RevealSection>

        {/* Botanical hairline separator */}
        <div
          aria-hidden="true"
          className="h-px w-full bg-[linear-gradient(90deg,transparent,rgba(167,243,208,0.22),transparent)]"
        />

        {/* C. Daily & Weekly Focus Activity */}
        <RevealSection>
          <DailyWeeklyActivity
            sessions={sessions}
            dailyWeekSeries={charts.dailyWeekSeries}
            weekRangeLabel={overview.weekRangeLabel}
            sessionsOverTime={charts.sessionsOverTime}
          />
        </RevealSection>

        <div
          aria-hidden="true"
          className="h-px w-full bg-[linear-gradient(90deg,transparent,rgba(244,241,234,0.14),transparent)]"
        />

        {/* D. Monthly Focus Journey + Calendar Heatmap */}
        <RevealSection>
          <MonthlyHeatmap
            sessions={sessions}
            monthlyWeeklySeries={charts.monthlyWeeklySeries}
            monthFocusSeconds={overview.monthFocusSeconds}
          />
        </RevealSection>

        <div
          aria-hidden="true"
          className="h-px w-full bg-[linear-gradient(90deg,transparent,rgba(167,243,208,0.18),transparent)]"
        />

        {/* E. Personal Insights */}
        <RevealSection>
          <InsightsSection
            insights={insights}
            averageSessionSeconds={overview.averageSessionSeconds}
          />
        </RevealSection>

        {/* Calm closing note */}
        <footer className="flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-8 sm:flex-row sm:items-center">
          <p className="max-w-md text-[0.74rem] leading-relaxed font-light text-white/38">
            Only fully completed Pomodoro Focus sessions are recorded in your
            local history. Short breaks, long breaks, paused time, and resets
            are never included.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="shrink-0 text-[0.6875rem] font-normal tracking-[0.18em] uppercase text-emerald-200/80 transition-colors duration-200 cursor-pointer hover:text-emerald-100 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
          >
            Return to Timer →
          </button>
        </footer>
      </div>
    </div>
  )
}
