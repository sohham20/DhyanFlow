/**
 * Polished calm sage-to-emerald switch styled for DhyanFlow Settings.
 */
export function SettingToggle({
  id,
  label,
  description,
  checked,
  onChange,
}) {
  return (
    <div className="flex items-start justify-between gap-5">
      <div className="flex min-w-0 flex-col gap-0.5">
        <label
          htmlFor={id}
          className="cursor-pointer text-[0.8125rem] font-normal text-[#f5f2ea]/92"
        >
          {label}
        </label>
        {description && (
          <p className="text-[0.71rem] leading-snug font-light text-white/45">
            {description}
          </p>
        )}
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-[24px] w-[42px] shrink-0 items-center rounded-full border p-[2px] transition-all duration-250 ease-out cursor-pointer focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-200/80 motion-reduce:transition-none ${
          checked
            ? 'border-emerald-200/52 bg-emerald-300/32 shadow-[0_0_12px_rgba(110,231,183,0.18)]'
            : 'border-white/15 bg-white/[0.06] hover:border-white/28'
        }`}
      >
        <span
          aria-hidden="true"
          className={`h-[18px] w-[18px] rounded-full transition-transform duration-250 ease-out motion-reduce:transition-none ${
            checked
              ? 'translate-x-[18px] bg-[#f5f2ea] shadow-[0_1px_6px_rgba(0,0,0,0.34)]'
              : 'translate-x-0 bg-white/55'
          }`}
        />
      </button>
    </div>
  )
}
