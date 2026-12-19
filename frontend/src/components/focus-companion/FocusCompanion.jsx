import { useEffect } from 'react'
import { ChevronRight, X } from 'lucide-react'
import { DailyFocusGoal } from './DailyFocusGoal'
import { QuickNotes } from './QuickNotes'
import { TaskList } from './TaskList'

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
      {/* Subtle left-edge toggle tab shown while collapsed */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="focus-companion-panel"
        aria-label="Open Focus Companion"
        title="Focus Companion"
        inert={isOpen}
        className={`fixed left-0 top-1/2 z-30 -translate-y-1/2 flex flex-col items-center gap-2 rounded-r-xl border border-l-0 border-white/15 bg-[#090e14]/55 px-1.5 py-3.5 text-white/65 backdrop-blur-md transition-all duration-300 cursor-pointer hover:border-white/30 hover:bg-[#090e14]/75 hover:text-white/95 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/75 motion-reduce:transition-none ${
          isOpen ? 'opacity-0 -translate-x-full pointer-events-none' : 'opacity-100 translate-x-0'
        }`}
      >
        <ChevronRight className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="text-[0.5625rem] font-light tracking-[0.22em] uppercase [writing-mode:vertical-rl] rotate-180"
        >
          Focus
        </span>
      </button>

      {/* Mobile backdrop for tap-outside dismissal */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 motion-reduce:transition-none md:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Left-side translucent panel (desktop) / slide-over drawer (mobile) */}
      <aside
        id="focus-companion-panel"
        role="complementary"
        aria-label="Focus Companion"
        inert={!isOpen}
        className={`fixed left-0 top-0 bottom-0 z-40 flex w-[min(88vw,20rem)] flex-col border-r border-white/12 bg-[#080d14]/78 backdrop-blur-xl shadow-[8px_0_32px_rgba(0,0,0,0.35)] transition-transform duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <h2 className="text-[0.6875rem] font-light tracking-[0.26em] uppercase text-white/85">
            Focus Companion
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Focus Companion"
            title="Close Focus Companion (Esc)"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition-colors duration-200 cursor-pointer hover:bg-white/8 hover:text-white/95 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/75"
          >
            <X className="h-4 w-4 stroke-[1.6]" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-7 overflow-y-auto px-5 py-5">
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
