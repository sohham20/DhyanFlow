import { useEffect } from 'react'
import { PanelLeftClose } from 'lucide-react'
import { DailyFocusGoal } from './DailyFocusGoal'
import { QuickNotes } from './QuickNotes'
import { TaskList } from './TaskList'

/**
 * Custom signature emblem pairing a minimal botanical leaf with subtle task lines.
 */
function FocusOrbEmblem() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-5 w-5 transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-3 motion-reduce:transition-none"
    >
      {/* Delicate sage leaf silhouette */}
      <path
        d="M5.5 14.5C5.5 8.8 10.2 5 16.5 4.5C16.2 10.8 12.6 15.2 7.2 15.2C6.4 15.2 5.9 15 5.5 14.5Z"
        stroke="rgba(167, 243, 208, 0.92)"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(167, 243, 208, 0.14)"
      />
      <path
        d="M6.2 14.2C8.8 11.4 11.6 9.3 14.2 7.8"
        stroke="rgba(167, 243, 208, 0.72)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Subtle task-list lines tucked beneath the leaf */}
      <path
        d="M11 17.5H18.5"
        stroke="rgba(255, 255, 255, 0.78)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M11 20.5H16"
        stroke="rgba(255, 255, 255, 0.5)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="8" cy="17.5" r="0.9" fill="rgba(167, 243, 208, 0.85)" />
      <circle cx="8" cy="20.5" r="0.9" fill="rgba(255, 255, 255, 0.5)" />
    </svg>
  )
}

/**
 * Collapsible left-side Focus Companion panel (slide-over drawer on mobile).
 * Floats cleanly above the scene without pushing or off-centering the Pomodoro timer.
 */
export function FocusCompanion({
  isOpen,
  onToggle,
  onClose,
  activeTasks,
  completedTasks,
  totalTasks,
  completedCount,
  taskProgressPercent,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  notes,
  onNotesChange,
  onClearNotes,
  dailyGoalMinutes,
  completedFocusMinutes,
  goalProgressPercent,
  onSetGoalHours,
}) {
  const activeTaskCount = activeTasks.length
  const badgeText = activeTaskCount > 9 ? '9+' : String(activeTaskCount)
  const triggerAriaLabel =
    activeTaskCount > 0
      ? `Open Focus Companion (${activeTaskCount} unfinished ${
          activeTaskCount === 1 ? 'task' : 'tasks'
        })`
      : 'Open Focus Companion'

  // Allow closing the expanded panel/drawer with the Escape key.
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <>
      {/* Signature floating Focus Orb launcher (expands on hover on desktop) */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="focus-companion-panel"
        aria-label={triggerAriaLabel}
        aria-hidden={isOpen || undefined}
        title="Focus Companion"
        inert={isOpen}
        className={`group fixed top-4 left-4 md:left-5 md:top-1/2 md:-translate-y-1/2 z-30 flex h-11.5 sm:h-12 md:h-13 items-center rounded-full border border-emerald-200/24 bg-[linear-gradient(145deg,rgba(18,34,29,0.74)_0%,rgba(8,14,19,0.84)_100%)] p-1.5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_30px_rgba(0,0,0,0.44),0_0_22px_rgba(110,231,183,0.14)] transition-all duration-350 ease-out cursor-pointer hover:border-emerald-200/48 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_12px_36px_rgba(0,0,0,0.52),0_0_28px_rgba(110,231,183,0.24)] active:scale-[0.96] focus-visible:outline-1 focus-visible:outline-offset-3 focus-visible:outline-emerald-200/80 motion-reduce:transition-none ${
          isOpen
            ? 'opacity-0 scale-90 -translate-x-4 pointer-events-none'
            : 'opacity-100 scale-100 translate-x-0'
        }`}
      >
        {/* Gentle ambient sage glow ring breathing softly while closed */}
        <span
          aria-hidden="true"
          className="focus-orb-halo pointer-events-none absolute -inset-1.5 -z-10 rounded-full bg-[radial-gradient(circle,rgba(110,231,183,0.28)_0%,rgba(52,211,153,0.08)_52%,transparent_76%)] blur-[4px]"
        />

        {/* Core emblem medallion */}
        <span className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-emerald-200/[0.08] ring-1 ring-emerald-200/20 transition-colors duration-300 group-hover:bg-emerald-200/[0.14] group-hover:ring-emerald-200/38">
          <FocusOrbEmblem />

          {/* Unfinished-task count indicator (hidden when 0 or all complete) */}
          {activeTaskCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-emerald-200/92 px-1 text-[0.6rem] leading-none font-medium tabular-nums text-[#08150f] ring-2 ring-[#0a1414]/90 shadow-[0_2px_8px_rgba(0,0,0,0.4)] transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
            >
              {badgeText}
            </span>
          )}
        </span>

        {/* Smooth hover/focus label reveal on tablet/desktop */}
        <span className="hidden md:grid grid-cols-[0fr] transition-[grid-template-columns] duration-350 ease-out group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr] motion-reduce:transition-none">
          <span className="overflow-hidden whitespace-nowrap">
            <span className="flex flex-col items-start pl-2.5 pr-3.5 opacity-0 -translate-x-1 transition-all duration-250 ease-out group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 motion-reduce:transition-none">
              <span className="text-[0.6875rem] font-normal tracking-[0.14em] uppercase text-white/92">
                Focus Companion
              </span>
              <span className="text-[0.6rem] font-light tracking-[0.06em] text-emerald-200/72">
                {activeTaskCount > 0
                  ? `${activeTaskCount} ${activeTaskCount === 1 ? 'task' : 'tasks'} remaining`
                  : 'Tasks & notes'}
              </span>
            </span>
          </span>
        </span>
      </button>

      {/* Mobile backdrop for tap-outside dismissal */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300 motion-reduce:transition-none md:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Left-side translucent panel (desktop) / slide-over drawer (mobile) */}
      <aside
        id="focus-companion-panel"
        role="complementary"
        aria-label="Focus Companion"
        inert={!isOpen}
        className={`fixed left-0 top-0 bottom-0 z-40 flex w-[min(90vw,22rem)] flex-col border-r border-white/14 bg-[#080d14]/82 backdrop-blur-2xl shadow-[12px_0_40px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[0.6875rem] font-normal tracking-[0.24em] uppercase text-white/90">
              Focus Companion
            </h2>
            <span className="text-[0.625rem] font-light tracking-[0.06em] text-white/42">
              Tasks, notes &amp; daily goal
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Focus Companion"
            title="Collapse panel (Esc)"
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border border-emerald-200/18 bg-emerald-200/[0.06] text-emerald-100/75 transition-all duration-200 cursor-pointer hover:border-emerald-200/40 hover:bg-emerald-200/[0.14] hover:text-white active:scale-95 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
          >
            <PanelLeftClose className="h-4 w-4 stroke-[1.7]" aria-hidden="true" />
          </button>
        </div>

        <div className="companion-scroll flex flex-1 flex-col gap-7 overflow-y-auto px-5 py-5">
          <TaskList
            activeTasks={activeTasks}
            completedTasks={completedTasks}
            totalTasks={totalTasks}
            completedCount={completedCount}
            taskProgressPercent={taskProgressPercent}
            onAddTask={onAddTask}
            onToggleTask={onToggleTask}
            onDeleteTask={onDeleteTask}
          />

          <div className="h-px w-full bg-white/8" aria-hidden="true" />

          <QuickNotes
            notes={notes}
            onChange={onNotesChange}
            onClear={onClearNotes}
          />

          <div className="h-px w-full bg-white/8" aria-hidden="true" />

          <DailyFocusGoal
            dailyGoalMinutes={dailyGoalMinutes}
            completedFocusMinutes={completedFocusMinutes}
            goalProgressPercent={goalProgressPercent}
            onSetGoalHours={onSetGoalHours}
          />
        </div>
      </aside>
    </>
  )
}
