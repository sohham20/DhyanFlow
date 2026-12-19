import { useState } from 'react'
import { Plus } from 'lucide-react'
import { TaskItem } from './TaskItem'

/**
 * Minimal task manager section with completion progress, inline validation,
 * active/completed separation, and Enter-key submission.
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
    <section aria-label="My Tasks" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[0.6875rem] font-normal tracking-[0.2em] uppercase text-white/80">
          My Tasks
        </h3>
        <span className="text-[0.6875rem] tabular-nums tracking-[0.06em] text-white/48 font-light">
          {completedCount} / {totalTasks}
        </span>
      </div>

      {/* Task completion progress bar */}
      <div
        role="progressbar"
        aria-label="Task completion progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={taskProgressPercent}
        className="h-1 w-full overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full rounded-full bg-white/75 transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${taskProgressPercent}%` }}
        />
      </div>

      {/* Add task form */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-0.5">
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
          placeholder="Add a focus task..."
          maxLength={140}
          className="min-w-0 flex-1 rounded-md border border-white/12 bg-white/6 px-3 py-2 text-[0.8125rem] font-light text-white/92 placeholder:text-white/35 transition-colors duration-200 focus:border-white/35 focus:bg-white/9 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add task"
          title="Add task"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/6 text-white/80 transition-colors duration-200 cursor-pointer hover:border-white/35 hover:bg-white/12 hover:text-white focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/75"
        >
          <Plus className="h-4 w-4 stroke-[1.7]" aria-hidden="true" />
        </button>
      </form>

      {validationError && (
        <p
          role="alert"
          className="text-[0.6875rem] font-light tracking-[0.02em] text-amber-200/80"
        >
          {validationError}
        </p>
      )}

      {/* Task lists or calm empty state */}
      {totalTasks === 0 ? (
        <p className="py-3 text-[0.75rem] leading-relaxed font-light text-white/40">
          No tasks yet. Add one quiet step to focus on.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {activeTasks.length > 0 && (
            <ul className="flex flex-col">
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
            <div className="flex flex-col gap-1 pt-1">
              <p className="text-[0.625rem] tracking-[0.18em] uppercase text-white/38 font-light">
                Completed ({completedTasks.length})
              </p>
              <ul className="flex flex-col">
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
          )}
        </div>
      )}
    </section>
  )
}
