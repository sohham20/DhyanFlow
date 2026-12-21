import { formatDuration } from '../../utils/focusAnalytics'

/**
 * Connected horizontal editorial overview strip separated by whisper-thin hairlines
 * rather than four identical dashboard cards.
 */
export function FocusOverviewStrip({
  allTimeFocusSeconds,
  totalCompletedSessions,
  averageSessionSeconds,
  longestSession,
}) {
  const items = [
    {
      label: 'Total Focus',
      value: formatDuration(allTimeFocusSeconds),
      note: allTimeFocusSeconds > 0 ? 'All recorded sessions' : 'Awaiting first round',
    },
    {
      label: 'Completed Sessions',
      value: String(totalCompletedSessions),
      note:
        totalCompletedSessions === 0
          ? 'No completed rounds'
          : totalCompletedSessions === 1
            ? '1 Focus round finished'
            : 'Focus rounds finished',
    },
    {
      label: 'Average Duration',
      value:
        averageSessionSeconds !== null
          ? formatDuration(averageSessionSeconds)
          : '—',
      note:
        averageSessionSeconds !== null
          ? 'Per completed session'
          : 'Shown after 1st session',
    },
    {
      label: 'Longest Session',
      value: longestSession ? formatDuration(longestSession.durationSeconds) : '—',
      note: longestSession ? `On ${longestSession.label}` : 'Shown after 1st session',
    },
  ]

  return (
    <section
      aria-label="Focus overview"
      className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-[linear-gradient(135deg,rgba(244,241,234,0.04)_0%,rgba(167,243,208,0.03)_50%,rgba(255,255,255,0.015)_100%)] backdrop-blur-md"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => (
          <div
            key={item.label}
            className={`flex flex-col justify-between gap-2.5 px-5 py-6 sm:px-7 sm:py-7 ${
              index % 2 === 1 ? 'border-l border-white/[0.08]' : ''
            } ${index >= 2 ? 'border-t border-white/[0.08] lg:border-t-0' : ''} ${
              index === 2 ? 'lg:border-l lg:border-white/[0.08]' : ''
            }`}
          >
            <span className="text-[0.65rem] font-normal tracking-[0.18em] uppercase text-white/48">
              {item.label}
            </span>
            <span className="stats-editorial-title text-[1.85rem] sm:text-[2.15rem] leading-none font-normal tabular-nums tracking-[-0.015em] text-[#f5f2ea]">
              {item.value}
            </span>
            <span className="text-[0.72rem] font-light text-white/44">
              {item.note}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
