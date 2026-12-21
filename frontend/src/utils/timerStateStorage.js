import { TIMER_MODES, getNextTimerTransition } from './timerConstants.js'

const STORAGE_KEY = 'dhyanflow.activeTimer.v1'
const VALID_MODES = new Set(['focus', 'shortBreak', 'longBreak'])
const VALID_ACTIVE_STATUSES = new Set(['running', 'paused'])

function isPositiveFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

function isNonNegativeFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function normalizeActiveFocusSession(raw, mode) {
  if (mode !== 'focus' || !raw || typeof raw !== 'object') return null
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null
  if (!isPositiveFinite(raw.startedAt)) return null
  if (!isPositiveFinite(raw.plannedSeconds)) return null

  return {
    id: raw.id.trim(),
    startedAt: Math.round(raw.startedAt),
    plannedSeconds: Math.round(raw.plannedSeconds),
    activeElapsedMs: isNonNegativeFinite(raw.activeElapsedMs)
      ? Math.round(raw.activeElapsedMs)
      : 0,
    segmentStartedAt: isPositiveFinite(raw.segmentStartedAt)
      ? Math.round(raw.segmentStartedAt)
      : null,
  }
}

/**
 * Validates raw persisted active-timer JSON safely.
 * Returns null if missing, corrupted, outdated, or not in running/paused state.
 */
export function normalizePersistedTimerState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  if (!VALID_MODES.has(raw.mode)) return null
  if (!VALID_ACTIVE_STATUSES.has(raw.status)) return null
  if (!isNonNegativeFinite(raw.remainingMs)) return null
  if (!isPositiveFinite(raw.sessionTotalMs)) return null

  const mode = raw.mode
  const status = raw.status
  const sessionTotalMs = Math.round(raw.sessionTotalMs)
  const remainingMs = Math.min(sessionTotalMs, Math.round(raw.remainingMs))
  const completedFocusCount = isNonNegativeFinite(raw.completedFocusCount)
    ? Math.floor(raw.completedFocusCount)
    : 0

  if (status === 'running') {
    if (!isPositiveFinite(raw.endTimeMs)) return null
    const activeSession = normalizeActiveFocusSession(raw.activeSession, mode)
    return {
      version: 1,
      mode,
      status: 'running',
      remainingMs,
      sessionTotalMs,
      endTimeMs: Math.round(raw.endTimeMs),
      completedFocusCount,
      activeSession,
      savedAt: isPositiveFinite(raw.savedAt) ? Math.round(raw.savedAt) : Date.now(),
    }
  }

  // Paused state never holds a live deadline or active segment start.
  const rawSession = normalizeActiveFocusSession(raw.activeSession, mode)
  return {
    version: 1,
    mode,
    status: 'paused',
    remainingMs,
    sessionTotalMs,
    endTimeMs: null,
    completedFocusCount,
    activeSession: rawSession ? { ...rawSession, segmentStartedAt: null } : null,
    savedAt: isPositiveFinite(raw.savedAt) ? Math.round(raw.savedAt) : Date.now(),
  }
}

/**
 * Saves an active (running or paused) timer snapshot to localStorage.
 * Clears storage automatically if given an idle/completed/null snapshot.
 */
export function saveTimerState(snapshot) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false
    }

    const normalized = normalizePersistedTimerState(snapshot)
    if (!normalized) {
      window.localStorage.removeItem(STORAGE_KEY)
      return true
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
    return true
  } catch {
    return false
  }
}

/**
 * Removes any persisted active timer state (used on reset or session completion).
 */
export function clearTimerState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false
    }
    window.localStorage.removeItem(STORAGE_KEY)
    return true
  } catch {
    return false
  }
}

/**
 * Loads and validates any persisted active timer snapshot from localStorage.
 */
export function loadTimerState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null
    }

    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw)
    const normalized = normalizePersistedTimerState(parsed)
    if (!normalized) {
      // Remove corrupted or stale records cleanly so startup stays healthy.
      window.localStorage.removeItem(STORAGE_KEY)
      return null
    }

    return normalized
  } catch {
    try {
      window?.localStorage?.removeItem(STORAGE_KEY)
    } catch {
      // Ignore cleanup errors.
    }
    return null
  }
}

/**
 * Pure helper that resolves a persisted snapshot at restore time (`now`),
 * handling paused sessions, live running sessions, and expired sessions
 * using the user's current automation settings and durations.
 */
export function resolveRestoredTimerState(
  persisted,
  {
    now = Date.now(),
    durations = {
      focus: TIMER_MODES.focus.durationSeconds,
      shortBreak: TIMER_MODES.shortBreak.durationSeconds,
      longBreak: TIMER_MODES.longBreak.durationSeconds,
    },
    sessionsBeforeLongBreak = 4,
    autoSkipBreaks = false,
    autoStartNext = false,
    createId = () => `session-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  } = {}
) {
  const snapshot = normalizePersistedTimerState(persisted)
  if (!snapshot) return null

  // Case 1: Paused — restore exact saved remaining time and mode.
  if (snapshot.status === 'paused') {
    return {
      mode: snapshot.mode,
      status: 'paused',
      remainingMs: snapshot.remainingMs,
      sessionTotalMs: snapshot.sessionTotalMs,
      endTimeMs: null,
      completedFocusCount: snapshot.completedFocusCount,
      activeSession: snapshot.activeSession,
      completedSessionToRecord: null,
      shouldClearStorage: false,
      shouldPersistSnapshot: false,
    }
  }

  // Case 2: Running and still has time left — compute exact remaining from deadline.
  const nextRemaining = Math.max(0, snapshot.endTimeMs - now)
  if (nextRemaining > 0) {
    return {
      mode: snapshot.mode,
      status: 'running',
      remainingMs: nextRemaining,
      sessionTotalMs: snapshot.sessionTotalMs,
      endTimeMs: snapshot.endTimeMs,
      completedFocusCount: snapshot.completedFocusCount,
      activeSession: snapshot.activeSession,
      completedSessionToRecord: null,
      shouldClearStorage: false,
      shouldPersistSnapshot: false,
    }
  }

  // Case 3: Running timer expired while tab/browser was closed.
  // Record ONLY the single real Focus session that was actually running,
  // clamped accurately to its deadline (`endTimeMs`).
  let completedSessionToRecord = null
  if (snapshot.mode === 'focus' && snapshot.activeSession) {
    const s = snapshot.activeSession
    const effectiveEndMs = Math.min(now, snapshot.endTimeMs)
    const segmentMs =
      s.segmentStartedAt !== null
        ? Math.max(0, effectiveEndMs - s.segmentStartedAt)
        : 0
    const maxPlannedMs = s.plannedSeconds * 1000
    const actualActiveMs = Math.min(
      maxPlannedMs,
      Math.max(0, s.activeElapsedMs + segmentMs)
    )
    const durationSeconds = Math.round(actualActiveMs / 1000)

    if (durationSeconds > 0) {
      completedSessionToRecord = {
        id: s.id,
        mode: 'focus',
        status: 'completed',
        startedAt: s.startedAt,
        completedAt: effectiveEndMs,
        durationSeconds,
        plannedSeconds: s.plannedSeconds,
      }
    }
  }

  const transition = getNextTimerTransition({
    finishedMode: snapshot.mode,
    completedFocusCount: snapshot.completedFocusCount,
    sessionsBeforeLongBreak,
    autoSkipBreaks,
    autoStartNext,
    shortBreakSeconds: durations.shortBreak,
    longBreakSeconds: durations.longBreak,
  })

  if (transition.shouldAutoStart) {
    const nextTotalMs = durations[transition.nextMode] * 1000
    const nextEndTimeMs = now + nextTotalMs
    const nextActiveSession =
      transition.nextMode === 'focus'
        ? {
            id: createId(),
            startedAt: now,
            plannedSeconds: Math.round(nextTotalMs / 1000),
            activeElapsedMs: 0,
            segmentStartedAt: now,
          }
        : null

    return {
      mode: transition.nextMode,
      status: 'running',
      remainingMs: nextTotalMs,
      sessionTotalMs: nextTotalMs,
      endTimeMs: nextEndTimeMs,
      completedFocusCount: transition.nextCompletedFocusCount,
      activeSession: nextActiveSession,
      completedSessionToRecord,
      shouldClearStorage: false,
      shouldPersistSnapshot: true,
    }
  }

  if (transition.shouldAdvanceToIdle) {
    const nextTotalMs = durations[transition.nextMode] * 1000
    return {
      mode: transition.nextMode,
      status: 'idle',
      remainingMs: nextTotalMs,
      sessionTotalMs: nextTotalMs,
      endTimeMs: null,
      completedFocusCount: transition.nextCompletedFocusCount,
      activeSession: null,
      completedSessionToRecord,
      shouldClearStorage: true,
      shouldPersistSnapshot: false,
    }
  }

  return {
    mode: snapshot.mode,
    status: 'completed',
    remainingMs: 0,
    sessionTotalMs: snapshot.sessionTotalMs,
    endTimeMs: null,
    completedFocusCount: transition.nextCompletedFocusCount,
    activeSession: null,
    completedSessionToRecord,
    shouldClearStorage: true,
    shouldPersistSnapshot: false,
  }
}
