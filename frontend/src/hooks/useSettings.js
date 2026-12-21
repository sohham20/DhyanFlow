import { useCallback, useEffect, useState } from 'react'
import {
  createDefaultSettings,
  loadSettings,
  normalizeSettings,
  saveSettings,
} from '../utils/settingsStorage'

/**
 * Owns DhyanFlow user preferences and persists them cleanly to localStorage.
 * Ready to connect to a Spring Boot + MySQL `/api/settings` endpoint later.
 */
export function useSettings() {
  const [settings, setSettings] = useState(() => loadSettings())

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  const updateTimer = useCallback((patch) => {
    setSettings((prev) =>
      normalizeSettings({
        ...prev,
        timer: { ...prev.timer, ...patch },
      })
    )
  }, [])

  const updateEnvironment = useCallback((patch) => {
    setSettings((prev) =>
      normalizeSettings({
        ...prev,
        environment: { ...prev.environment, ...patch },
      })
    )
  }, [])

  const updateSound = useCallback((patch) => {
    setSettings((prev) =>
      normalizeSettings({
        ...prev,
        sound: { ...prev.sound, ...patch },
      })
    )
  }, [])

  const updateNotifications = useCallback((patch) => {
    setSettings((prev) =>
      normalizeSettings({
        ...prev,
        notifications: { ...prev.notifications, ...patch },
      })
    )
  }, [])

  const updateAppearance = useCallback((patch) => {
    setSettings((prev) =>
      normalizeSettings({
        ...prev,
        appearance: { ...prev.appearance, ...patch },
      })
    )
  }, [])

  const resetTimerDefaults = useCallback(() => {
    const defaults = createDefaultSettings()
    setSettings((prev) =>
      normalizeSettings({
        ...prev,
        timer: defaults.timer,
      })
    )
  }, [])

  return {
    settings,
    updateTimer,
    updateEnvironment,
    updateSound,
    updateNotifications,
    updateAppearance,
    resetTimerDefaults,
  }
}
