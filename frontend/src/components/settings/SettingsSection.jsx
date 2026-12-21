/**
 * Refined translucent botanical card shell for DhyanFlow Settings groups.
 */
export function SettingsSection({
  title,
  subtitle,
  icon: Icon,
  action,
  children,
  className = '',
}) {
  return (
    <section
      aria-label={title}
      className={`flex h-full flex-col gap-4 rounded-3xl border border-white/[0.1] bg-[linear-gradient(155deg,rgba(244,241,234,0.045)_0%,rgba(167,243,208,0.02)_56%,rgba(255,255,255,0.012)_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_12px_32px_rgba(0,0,0,0.22)] transition-colors duration-250 hover:border-white/[0.15] ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {Icon && (
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-200/[0.1] ring-1 ring-emerald-200/20 text-emerald-200/86 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <Icon className="h-4 w-4 stroke-[1.6]" aria-hidden="true" />
            </span>
          )}
          <div className="flex flex-col gap-0.5">
            <h2 className="stats-editorial-title text-[1.18rem] font-normal leading-tight tracking-[-0.005em] text-[#f5f2ea]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[0.72rem] leading-relaxed font-light text-white/48">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {action}
      </div>

      {children}
    </section>
  )
}
