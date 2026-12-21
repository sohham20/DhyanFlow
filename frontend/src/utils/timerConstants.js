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

/**
 * Pure transition calculator for Pomodoro completion & automation rules.
 * Never skips a Focus session — skips breaks when `autoSkipBreaks` is ON
 * OR when the scheduled break has a zero-minute duration (`0` seconds).
 */
export function getNextTimerTransition({
  finishedMode,
  completedFocusCount,
  sessionsBeforeLongBreak = 4,
  autoSkipBreaks = false,
  autoStartNext = false,
  shortBreakSeconds = TIMER_MODES.shortBreak.durationSeconds,
  longBreakSeconds = TIMER_MODES.longBreak.durationSeconds,
}) {
  const interval = Math.max(1, Math.round(sessionsBeforeLongBreak))

  if (finishedMode === 'focus') {
    const nextCount = completedFocusCount + 1

    if (autoSkipBreaks) {
      return {
        nextMode: 'focus',
        nextCompletedFocusCount: 0,
        shouldAutoStart: Boolean(autoStartNext),
        shouldAdvanceToIdle: !autoStartNext,
      }
    }

    const isLongBreak = nextCount >= interval
    const candidateMode = isLongBreak ? 'longBreak' : 'shortBreak'
    const candidateDuration = isLongBreak ? longBreakSeconds : shortBreakSeconds
    const nextCompletedFocusCount = isLongBreak ? 0 : nextCount

    // A zero-minute break has no duration, so always skip directly to Focus
    // while preserving the Focus cycle counter for any non-zero Long Break.
    if (candidateDuration <= 0) {
      return {
        nextMode: 'focus',
        nextCompletedFocusCount,
        shouldAutoStart: Boolean(autoStartNext),
        shouldAdvanceToIdle: !autoStartNext,
      }
    }

    return {
      nextMode: candidateMode,
      nextCompletedFocusCount,
      shouldAutoStart: Boolean(autoStartNext),
      shouldAdvanceToIdle: false,
    }
  }

  // Break finished — always move back to Focus.
  return {
    nextMode: 'focus',
    nextCompletedFocusCount: completedFocusCount,
    shouldAutoStart: Boolean(autoStartNext),
    shouldAdvanceToIdle: Boolean(autoSkipBreaks && !autoStartNext),
  }
}
