import { Check, Leaf, Trash2 } from 'lucide-react'

/**
 * Distinctive frosted botanical task card with smooth check animation,
 * delicate sage stem accent, rewarding completed treatment, and discreet delete.
 */
export function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li
      className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border px-3.5 py-3 transition-all duration-250 ease-out ${
        task.completed
          ? 'border-emerald-200/12 bg-emerald-200/[0.03] shadow-none hover:border-emerald-200/24 hover:bg-emerald-200/[0.055]'
          : 'border-white/12 bg-[linear-gradient(155deg,rgba(255,255,255,0.075)_0%,rgba(255,255,255,0.028)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_4px_14px_rgba(0,0,0,0.22)] hover:border-emerald-200/28 hover:bg-[linear-gradient(155deg,rgba(167,243,208,0.08)_0%,rgba(255,255,255,0.04)_100%)] hover:-translate-y-px motion-reduce:hover:translate-y-0'
      }`}
    >
      {/* Subtle botanical sage edge accent */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-3 bottom-3 w-[2px] rounded-r-full transition-colors duration-250 ${
          task.completed
            ? 'bg-emerald-200/30'
            : 'bg-emerald-200/0 group-hover:bg-emerald-200/55'
        }`}
      />

      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-pressed={task.completed}
        aria-label={
          task.completed
            ? `Mark "${task.title}" as incomplete`
            : `Mark "${task.title}" as completed`
        }
        className={`flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full border transition-all duration-250 ease-out cursor-pointer active:scale-90 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80 motion-reduce:transition-none ${
          task.completed
            ? 'border-emerald-200/75 bg-[linear-gradient(135deg,#bbf7d0_0%,#6ee7b7_100%)] text-[#071a12] shadow-[0_0_12px_rgba(110,231,183,0.3)]'
            : 'border-white/35 bg-white/[0.03] text-transparent hover:border-emerald-200/70 hover:bg-emerald-200/[0.08]'
        }`}
      >
        <Check
          className={`h-3.5 w-3.5 stroke-[2.6] transition-all duration-200 ease-out motion-reduce:transition-none ${
            task.completed ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
          }`}
          aria-hidden="true"
        />
      </button>

      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span
          className={`min-w-0 flex-1 text-[0.8125rem] leading-snug font-light break-words transition-colors duration-200 ${
            task.completed
              ? 'line-through decoration-emerald-200/30 text-white/44'
              : 'text-white/92'
          }`}
        >
          {task.title}
        </span>

        {task.completed && (
          <Leaf
            className="h-3 w-3 shrink-0 stroke-[1.6] text-emerald-200/42"
            aria-hidden="true"
          />
        )}
      </div>

      <button
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={`Delete "${task.title}"`}
        title="Delete task"
        className="inline-flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg text-white/55 transition-all duration-200 cursor-pointer hover:bg-rose-300/12 hover:text-rose-200/90 focus-visible:opacity-100 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/75 sm:opacity-32 sm:group-hover:opacity-90"
      >
        <Trash2 className="h-3.5 w-3.5 stroke-[1.6]" aria-hidden="true" />
      </button>
    </li>
  )
}
