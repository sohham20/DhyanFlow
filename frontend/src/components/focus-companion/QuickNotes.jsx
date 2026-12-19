/**
 * Minimal auto-saved scratchpad for quick thoughts during focus sessions.
 */
export function QuickNotes({ notes, onChange, onClear }) {
  const hasNotes = notes.length > 0

  return (
    <section aria-label="Quick Notes" className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[0.6875rem] font-normal tracking-[0.2em] uppercase text-white/80">
          Quick Notes
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-[0.625rem] tracking-[0.12em] uppercase text-white/35 font-light">
            Auto-saved
          </span>
          {hasNotes && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear quick notes"
              className="text-[0.625rem] tracking-[0.14em] uppercase text-white/45 transition-colors duration-200 cursor-pointer hover:text-white/85 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/75 rounded-xs"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <label htmlFor="focus-quick-notes" className="sr-only">
        Quick notes
      </label>
      <textarea
        id="focus-quick-notes"
        value={notes}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Jot down a thought so you can stay in flow..."
        rows={4}
        className="w-full resize-y min-h-[6rem] rounded-md border border-white/12 bg-white/6 px-3 py-2.5 text-[0.8125rem] leading-relaxed font-light text-white/88 placeholder:text-white/35 transition-colors duration-200 focus:border-white/35 focus:bg-white/9 focus:outline-none"
      />
    </section>
  )
}
