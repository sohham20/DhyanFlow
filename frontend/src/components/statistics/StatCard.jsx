/**
 * Minimal frosted metric card used across the Focus Statistics overview.
 */
export function StatCard({ label, value, meta, icon: Icon, highlight = false }) {
  return (
    <div
      className={`group flex flex-col justify-between gap-3.5 rounded-2xl border p-4.5 sm:p-5 transition-colors duration-250 ${
        highlight
          ? 'border-emerald-200/20 bg-[linear-gradient(155deg,rgba(167,243,208,0.085)_0%,rgba(255,255,255,0.025)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_28px_rgba(0,0,0,0.26)]'
          : 'border-white/10 bg-[linear-gradient(155deg,rgba(255,255,255,0.055)_0%,rgba(255,255,255,0.018)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_24px_rgba(0,0,0,0.22)] hover:border-emerald-200/20'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[0.6875rem] font-normal tracking-[0.16em] uppercase text-white/55">
          {label}
        </span>
        {Icon && (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-200/[0.08] ring-1 ring-emerald-200/18 text-emerald-200/80">
            <Icon className="h-3.5 w-3.5 stroke-[1.65]" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-[1.75rem] sm:text-[2rem] leading-none font-light tabular-nums tracking-[-0.02em] text-white/95">
          {value}
        </span>
        {meta && (
          <span className="text-[0.72rem] font-light text-white/46">
            {meta}
          </span>
        )}
      </div>
    </div>
  )
}
