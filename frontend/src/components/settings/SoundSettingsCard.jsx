import { Volume2, VolumeX } from 'lucide-react'
import { SettingsSection } from './SettingsSection'

/**
 * Ambient Sound card with polished master volume slider synced live with SoundControl.
 */
export function SoundSettingsCard({ volume, onVolumeChange }) {
  const volumePercent = Math.round(volume * 100)
  const VolumeIcon = volumePercent > 0 ? Volume2 : VolumeX

  return (
    <SettingsSection
      title="Ambient Sound"
      subtitle="Master ambient volume shared across every nature environment."
      icon={Volume2}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="settings-master-volume"
            className="inline-flex items-center gap-2 text-[0.8125rem] font-normal text-[#f5f2ea]/90"
          >
            <VolumeIcon
              className="h-3.5 w-3.5 stroke-[1.65] text-emerald-200/82"
              aria-hidden="true"
            />
            <span>Master volume</span>
          </label>
          <span className="rounded-full border border-emerald-200/20 bg-emerald-200/[0.08] px-2.5 py-0.5 text-[0.7rem] tabular-nums text-emerald-100/92">
            {volumePercent}%
          </span>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-1.5">
          <input
            id="settings-master-volume"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            aria-valuetext={`${volumePercent}%`}
            onChange={(event) => onVolumeChange(event.target.value)}
            style={{ '--slider-progress': `${volumePercent}%` }}
            className="ambient-slider w-full"
          />
        </div>
      </div>

      <p className="mt-auto text-[0.7rem] font-light text-white/40">
        Saved automatically and kept in sync with the bottom sound control.
        Playback remains manual to respect browser autoplay rules.
      </p>
    </SettingsSection>
  )
}
