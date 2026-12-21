import { useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  Flower2,
  Leaf,
  Plus,
  Sprout,
} from 'lucide-react'
import { TaskItem } from './TaskItem'

function getGardenMessage(totalTasks, completedCount) {
  if (totalTasks === 0) return 'Plant your first seed.'
  if (completedCount === totalTasks) return "Beautiful work. You've grown today."
  if (completedCount > 0) return 'Your focus is growing.'
  return 'Take one calm step at a time.'
}

/**
 * Focus Garden task manager section with botanical progress header,
 * refined frosted input, elevated task cards, calm empty state,
 * and collapsible Completed section.
 */
export function TaskList({
  activeTasks,
  completedTasks,
  totalTasks,
  completedCount,
  taskProgressPercent,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) {
  const [draft, setDraft] = useState('')
  const [validationError, setValidationError] = useState('')
  const [isCompletedOpen, setIsCompletedOpen] = useState(true)

  const allDone = totalTasks > 0 && completedCount === totalTasks
  const message = getGardenMessage(totalTasks, completedCount)
  const HeaderIcon = allDone ? Flower2 : Sprout

  const handleSubmit = (event) => {
    event.preventDefault()
    const added = onAddTask(draft)
    if (!added) {
      setValidationError('Enter a task before adding.')
      return
    }
    setDraft('')
    setValidationError('')
  }

  return (
    <section aria-label="My Focus Garden" className="flex flex-col gap-4">
      {/* Botanical Header & Growth Progress Card */}
      <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200/14 bg-[linear-gradient(155deg,rgba(167,243,208,0.065)_0%,rgba(255,255,255,0.02)_100%)] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 transition-colors duration-300 ${
                allDone
                  ? 'bg-emerald-200/16 ring-emerald-200/32 text-emerald-200'
                  : 'bg-emerald-200/10 ring-emerald-200/20 text-emerald-200/85'
              }`}
            >
              <HeaderIcon className="h-4 w-4 stroke-[1.65]" aria-hidden="true" />
            </span>

            <div className="flex min-w-0 flex-col gap-0.5">
              <h3 className="text-[0.75rem] font-normal tracking-[0.14em] uppercase text-white/92">
                My Focus Garden
              </h3>
              <p className="text-[0.6875rem] leading-snug font-light text-emerald-100/62">
                {message}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end leading-none">
            <span className="tabular-nums text-[0.8125rem] font-normal text-white/92">
              <span className={allDone ? 'text-emerald-200' : 'text-emerald-200/90'}>
                {completedCount}
              </span>
              <span className="mx-0.5 text-white/30">/</span>
              <span className="text-white/55">{totalTasks}</span>
            </span>
            <span className="mt-1 text-[0.6rem] tabular-nums tracking-[0.08em] text-white/40 font-light">
              {taskProgressPercent}%
            </span>
          </div>
        </div>

        {/* Soft sage-to-emerald growth progress bar */}
        <div
          role="progressbar"
          aria-label="Task completion progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={taskProgressPercent}
          className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
        >
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,rgba(167,243,208,0.68)_0%,rgba(110,231,183,0.92)_100%)] shadow-[0_0_10px_rgba(110,231,183,0.3)] transition-[width] duration-400 ease-out motion-reduce:transition-none"
            style={{ width: `${taskProgressPercent}%` }}
          />
        </div>
      </div>

      {/* Distinct Task Entry Surface */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 rounded-2xl border border-white/14 bg-white/[0.065] p-1.5 pl-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_4px_16px_rgba(0,0,0,0.2)] transition-all duration-250 focus-within:border-emerald-200/38 focus-within:bg-white/[0.095] focus-within:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_3px_rgba(167,243,208,0.07)]"
      >
        <label htmlFor="focus-task-input" className="sr-only">
          Add a new task
        </label>
        <input
          id="focus-task-input"
          type="text"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value)
            if (validationError) setValidationError('')
          }}
          placeholder="What would you like to accomplish?"
          maxLength={140}
          className="min-w-0 flex-1 bg-transparent py-1.5 text-[0.8125rem] font-light text-white/92 placeholder:text-white/38 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add task"
          title="Add task (Enter)"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200/28 bg-emerald-200/14 text-emerald-100 transition-all duration-200 cursor-pointer hover:border-emerald-200/52 hover:bg-emerald-200/24 hover:text-white active:scale-95 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80"
        >
          <Plus className="h-4 w-4 stroke-[2]" aria-hidden="true" />
        </button>
      </form>

      {validationError && (
        <p
          role="alert"
          className="-mt-2 px-1.5 text-[0.6875rem] font-light tracking-[0.01em] text-amber-200/85"
        >
          {validationError}
        </p>
      )}

      {/* Active & Completed Task Cards or Empty State */}
      {totalTasks === 0 ? (
        <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-dashed border-emerald-200/18 bg-[radial-gradient(circle_at_50%_0%,rgba(167,243,208,0.065)_0%,rgba(255,255,255,0.015)_72%)] px-4 py-7 text-center">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-emerald-200/[0.08] ring-1 ring-emerald-200/18">
            <Sprout
              className="h-5 w-5 stroke-[1.55] text-emerald-200/80"
              aria-hidden="true"
            />
            <Leaf
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 stroke-[1.7] text-emerald-200/45"
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-[0.8125rem] font-normal tracking-[0.02em] text-white/78">
              Your garden is waiting.
            </p>
            <p className="text-[0.6875rem] leading-relaxed font-light text-white/44">
              Add a task and let your focus grow.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {activeTasks.length > 0 && (
            <ul className="flex flex-col gap-2.5">
              {activeTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={onToggleTask}
                  onDelete={onDeleteTask}
                />
              ))}
            </ul>
          )}

          {completedTasks.length > 0 && (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setIsCompletedOpen((prev) => !prev)}
                aria-expanded={isCompletedOpen}
                aria-controls="completed-tasks-list"
                className="group flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-left transition-colors duration-200 cursor-pointer hover:border-emerald-200/20 hover:bg-emerald-200/[0.04] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/75"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-3.5 w-3.5 stroke-[1.7] text-emerald-200/68"
                    aria-hidden="true"
                  />
                  <span className="text-[0.625rem] font-normal tracking-[0.18em] uppercase text-white/62 transition-colors duration-200 group-hover:text-white/85">
                    Completed
                  </span>
                  <span className="rounded-full border border-emerald-200/18 bg-emerald-200/[0.08] px-2 py-0.5 text-[0.6rem] tabular-nums leading-none text-emerald-100/80">
                    {completedTasks.length}
                  </span>
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 stroke-[1.7] text-white/45 transition-transform duration-250 ease-out motion-reduce:transition-none ${
                    isCompletedOpen ? 'rotate-180' : 'rotate-0'
                  }`}
                  aria-hidden="true"
                />
              </button>

              <div
                id="completed-tasks-list"
                inert={!isCompletedOpen}
                className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none ${
                  isCompletedOpen
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <ul className="flex flex-col gap-2 pt-0.5">
                    {completedTasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onToggle={onToggleTask}
                        onDelete={onDeleteTask}
                      />
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
