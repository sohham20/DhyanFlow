import { DEFAULT_ENVIRONMENT, ENVIRONMENTS } from './environments.js'

const STORAGE_KEY = 'dhyanflow.settings.v1'

export const SETTINGS_LIMITS = {
  focusMinutes: { min: 1, max: 120, default: 25 },
  shortBreakMinutes: { min: 0, max: 60, default: 5 },
  longBreakMinutes: { min: 0, max: 90, default: 15 },
  sessionsBeforeLongBreak: { min: 1, max: 12, default: 4 },
  masterVolume: { min: 0, max: 1, default: 0.25 },
}

export function createDefaultSettings() {
  return {
    version: 1,
    timer: {
      focusMinutes: SETTINGS_LIMITS.focusMinutes.default,
      shortBreakMinutes: SETTINGS_LIMITS.shortBreakMinutes.default,
      longBreakMinutes: SETTINGS_LIMITS.longBreakMinutes.default,
      sessionsBeforeLongBreak: SETTINGS_LIMITS.sessionsBeforeLongBreak.default,
      autoSkipBreaks: false,
      autoStartNext: false,
    },
    environment: {
      defaultEnvironment: DEFAULT_ENVIRONMENT,
      lastEnvironment: DEFAULT_ENVIRONMENT,
      autoLoadPreferred: true,
    },
    sound: {
      masterVolume: SETTINGS_LIMITS.masterVolume.default,
      autoPlayAfterInteraction: false,
      midnightInsectsEnabled: true,
    },
    notifications: {
      browserEnabled: false,
    },
    appearance: {
      dimOverlayDuringFocus: true,
    },
  }
}

function clampInteger(value, { min, max, default: fallback }) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return fallback
  const rounded = Math.round(numeric)
  if (rounded < min || rounded > max) return fallback
  return rounded
}

function clampVolume(value) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return SETTINGS_LIMITS.masterVolume.default
  return Math.min(1, Math.max(0, Number(numeric.toFixed(2))))
}

function normalizeEnvironmentId(value, fallback = DEFAULT_ENVIRONMENT) {
  if (typeof value === 'string' && Object.hasOwn(ENVIRONMENTS, value)) {
    return value
  }
  return fallback
}

/**
 * Validates a raw timer duration/count input before saving.
 * Returns { valid: true, value } or { valid: false, error }.
 */
export function validateTimerSetting(key, rawValue) {
  const limit = SETTINGS_LIMITS[key]
  if (!limit) return { valid: false, error: 'Unknown setting.' }

  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    return { valid: false, error: `Enter a number from ${limit.min} to ${limit.max}.` }
  }

  const numeric = Number(rawValue)
  if (!Number.isFinite(numeric) || !Number.isInteger(numeric)) {
    return { valid: false, error: 'Use a whole number.' }
  }

  if (numeric < limit.min || numeric > limit.max) {
    return { valid: false, error: `Must be between ${limit.min} and ${limit.max}.` }
  }

  return { valid: true, value: numeric }
}

/**
 * Normalizes stored or partial settings JSON so missing, invalid,
 * or outdated fields safely fall back to DhyanFlow defaults.
 */
export function normalizeSettings(raw) {
  const defaults = createDefaultSettings()
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults
  }

  const timer = raw.timer && typeof raw.timer === 'object' ? raw.timer : {}
  const env =
    raw.environment && typeof raw.environment === 'object'
      ? raw.environment
      : {}
  const sound = raw.sound && typeof raw.sound === 'object' ? raw.sound : {}
  const notifications =
    raw.notifications && typeof raw.notifications === 'object'
      ? raw.notifications
      : {}
  const appearance =
    raw.appearance && typeof raw.appearance === 'object' ? raw.appearance : {}

  return {
    version: 1,
    timer: {
      focusMinutes: clampInteger(
        timer.focusMinutes,
        SETTINGS_LIMITS.focusMinutes
      ),
      shortBreakMinutes: clampInteger(
        timer.shortBreakMinutes,
        SETTINGS_LIMITS.shortBreakMinutes
      ),
      longBreakMinutes: clampInteger(
        timer.longBreakMinutes,
        SETTINGS_LIMITS.longBreakMinutes
      ),
      sessionsBeforeLongBreak: clampInteger(
        timer.sessionsBeforeLongBreak,
        SETTINGS_LIMITS.sessionsBeforeLongBreak
      ),
      autoSkipBreaks: Boolean(timer.autoSkipBreaks),
      autoStartNext: Boolean(timer.autoStartNext),
    },
    environment: {
      defaultEnvironment: normalizeEnvironmentId(
        env.defaultEnvironment,
        defaults.environment.defaultEnvironment
      ),
      lastEnvironment: normalizeEnvironmentId(
        env.lastEnvironment,
        defaults.environment.lastEnvironment
      ),
      autoLoadPreferred:
        typeof env.autoLoadPreferred === 'boolean'
          ? env.autoLoadPreferred
          : defaults.environment.autoLoadPreferred,
    },
    sound: {
      masterVolume: clampVolume(sound.masterVolume),
      autoPlayAfterInteraction: Boolean(sound.autoPlayAfterInteraction),
      midnightInsectsEnabled:
        typeof sound.midnightInsectsEnabled === 'boolean'
          ? sound.midnightInsectsEnabled
          : defaults.sound.midnightInsectsEnabled,
    },
    notifications: {
      browserEnabled: Boolean(notifications.browserEnabled),
    },
    appearance: {
      dimOverlayDuringFocus:
        typeof appearance.dimOverlayDuringFocus === 'boolean'
          ? appearance.dimOverlayDuringFocus
          : defaults.appearance.dimOverlayDuringFocus,
    },
  }
}

/**
 * Resolves which environment should load when DhyanFlow opens.
 */
export function resolveStartupEnvironment(settings) {
  const normalized = normalizeSettings(settings)
  return normalized.environment.autoLoadPreferred
    ? normalized.environment.defaultEnvironment
    : normalized.environment.lastEnvironment
}

/**
 * Safely reads user settings from localStorage.
 * Isolated here so storage can later swap to a Spring Boot REST API cleanly.
 */
export function loadSettings() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultSettings()
    }

    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultSettings()

    return normalizeSettings(JSON.parse(raw))
  } catch {
    return createDefaultSettings()
  }
}

/**
 * Persists user settings safely to localStorage.
 */
export function saveSettings(settings) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeSettings(settings)))
    return true
  } catch {
    return false
  }
}
