import { ENVIRONMENTS } from '../../utils/environments'
import { AuroraCanvas } from './AuroraCanvas'
import { MidnightCanvas } from './MidnightCanvas'
import { RainfallCanvas } from './RainfallCanvas'
import { SnowfallCanvas } from './SnowfallCanvas'

/**
 * Full-screen atmospheric background layer behind the transparent Pomodoro timer.
 * Renders Plain, Snowfall, Rainfall, Midnight, or Aurora Lights.
 */
export function EnvironmentBackground({ environment }) {
  const isSnowfall = environment === ENVIRONMENTS.snowfall.id
  const isRainfall = environment === ENVIRONMENTS.rainfall.id
  const isMidnight = environment === ENVIRONMENTS.midnight.id
  const isAurora = environment === ENVIRONMENTS.aurora.id
  const snow = ENVIRONMENTS.snowfall
  const rain = ENVIRONMENTS.rainfall
  const midnight = ENVIRONMENTS.midnight
  const aurora = ENVIRONMENTS.aurora

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#17202b_0%,#0c1117_58%,#080b0f_100%)]"
    >
      {/* Real winter forest photograph fading smoothly in when Snowfall is selected */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
          isSnowfall ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src={snow.imageSrc}
          alt=""
          className="h-full w-full object-cover object-center brightness-[0.82] contrast-[1.04]"
        />

        {/* Soft atmospheric scrim improves timer legibility with zero boxed panels */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(8,14,19,0.52)_0%,rgba(8,14,19,0.28)_48%,rgba(5,9,13,0.62)_100%)]" />
      </div>

      {/* Real misty tropical rainforest photograph fading smoothly in when Rainfall is selected */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
          isRainfall ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src={rain.imageSrc}
          alt=""
          className="h-full w-full object-cover object-center brightness-[0.82] contrast-[1.03]"
        />

        {/* Subtle top and center darkening preserves natural emerald greens while keeping the timer legible */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,18,12,0.58)_0%,rgba(6,16,10,0.22)_46%,rgba(5,12,8,0.42)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(5,14,9,0.52)_0%,rgba(6,15,10,0.22)_48%,rgba(4,10,7,0.34)_100%)]" />
      </div>

      {/* Real starry mountain lake and pine forest photograph fading smoothly in when Midnight is selected */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
          isMidnight ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src={midnight.imageSrc}
          alt=""
          className="h-full w-full object-cover object-center brightness-[0.9] contrast-[1.04]"
        />

        {/* Subtle night-toned vignette preserves deep navy, pine greens, and lake reflection while keeping the timer legible */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(5,10,20,0.44)_0%,rgba(6,11,22,0.18)_48%,rgba(3,6,14,0.42)_100%)]" />
      </div>

      {/* Real Northern Lights photograph fading smoothly in when Aurora Lights is selected */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
          isAurora ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src={aurora.imageSrc}
          alt=""
          className="h-full w-full object-cover object-center brightness-[0.86] contrast-[1.03]"
        />

        {/* Subtle Arctic night scrim preserves natural green and purple hues while keeping the white timer crisp */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(5,12,22,0.52)_0%,rgba(5,11,20,0.22)_50%,rgba(3,7,15,0.46)_100%)]" />
      </div>

      {/* Live environmental animations rendered only while their scene is active */}
      {isSnowfall && <SnowfallCanvas />}
      {isRainfall && <RainfallCanvas />}
      {isMidnight && <MidnightCanvas />}
      {isAurora && <AuroraCanvas />}
    </div>
  )
}
