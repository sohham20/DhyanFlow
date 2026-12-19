export const TIMER_MODES = {
  focus: {
    id: 'focus',
    label: 'Focus',
    durationSeconds: 25 * 60,
  },
  shortBreak: {
    id: 'shortBreak',
    label: 'Short Break',
    durationSeconds: 5 * 60,
  },
  longBreak: {
    id: 'longBreak',
    label: 'Long Break',
    durationSeconds: 15 * 60,
  },
}

export const TIMER_MODE_LIST = [
  TIMER_MODES.focus,
  TIMER_MODES.shortBreak,
  TIMER_MODES.longBreak,
]

export const DEFAULT_MODE = 'focus'

/**
 * Formats seconds into MM:SS (for example, 1500 -> "25:00").
 */
export function formatTime(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
