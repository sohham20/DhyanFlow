import { Check, Trash2 } from 'lucide-react'

/**
 * Single minimal task row with accessible completion toggle and delete action.
 */
export function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li className="group flex items-start gap-2.5 py-2 border-b border-white/6 last:border-b-0">
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-pressed={task.completed}
        aria-label={
          task.completed
            ? `Mark "${task.title}" as incomplete`
            : `Mark "${task.title}" as completed`
        }
        className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/75 ${
          task.completed
            ? 'border-white/70 bg-white/80 text-[#0c1218]'
            : 'border-white/30 bg-transparent text-transparent hover:border-white/65'
        }`}
      >
        <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
      </button>

      <span
        className={`flex-1 text-[0.8125rem] leading-relaxed font-light break-words transition-colors duration-200 ${
          task.completed ? 'line-through text-white/38' : 'text-white/88'
        }`}
      >
        {task.title}
      </span>

      <button
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={`Delete "${task.title}"`}
        title="Delete task"
        className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/35 transition-colors duration-200 cursor-pointer hover:text-white/85 focus-visible:opacity-100 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/75 sm:opacity-45 sm:group-hover:opacity-100"
      >
        <Trash2 className="h-3.5 w-3.5 stroke-[1.6]" aria-hidden="true" />
      </button>
    </li>
  )
}
