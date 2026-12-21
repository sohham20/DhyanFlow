const STORAGE_KEY = 'dhyanflow.focusSessions.v1'
const MAX_SINGLE_SESSION_SECONDS = 24 * 60 * 60

/**
 * Returns a date key in the user's local timezone (YYYY-MM-DD).
 */
export function getLocalDateKey(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function createSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Validates and normalizes a completed focus session record.
 * Strictly rejects breaks, incomplete sessions, invalid timestamps, or zero durations.
 * Shape matches a future Spring Boot / MySQL `focus_sessions` entity.
 */
export function normalizeFocusSession(item) {
  if (!item || typeof item !== 'object') return null
  if (typeof item.id !== 'string' || !item.id.trim()) return null
  if (item.mode !== 'focus') return null
  if (item.status !== 'completed') return null

  const startedAt = Number(item.startedAt)
  const completedAt = Number(item.completedAt)
  if (!Number.isFinite(startedAt) || startedAt <= 0) return null
  if (!Number.isFinite(completedAt) || completedAt < startedAt) return null

  const durationSeconds = Math.round(Number(item.durationSeconds))
  if (
    !Number.isFinite(durationSeconds) ||
    durationSeconds <= 0 ||
    durationSeconds > MAX_SINGLE_SESSION_SECONDS
  ) {
    return null
  }

  const rawPlanned = Number(item.plannedSeconds)
  const plannedSeconds =
    Number.isFinite(rawPlanned) && rawPlanned > 0
      ? Math.round(rawPlanned)
      : durationSeconds

  return {
    id: item.id.trim(),
    mode: 'focus',
    status: 'completed',
    startedAt: Math.round(startedAt),
    completedAt: Math.round(completedAt),
    durationSeconds,
    plannedSeconds,
    dateKey: getLocalDateKey(completedAt),
    environment:
      typeof item.environment === 'string' && item.environment.trim()
        ? item.environment.trim()
        : 'plain',
  }
}

/**
 * Deduplicates sessions by unique ID and sorts chronologically (oldest -> newest).
 */
export function deduplicateFocusSessions(items) {
  if (!Array.isArray(items)) return []
  const seen = new Set()
  const normalized = []

  for (const raw of items) {
    const record = normalizeFocusSession(raw)
    if (!record || seen.has(record.id)) continue
    seen.add(record.id)
    normalized.push(record)
  }

  normalized.sort((a, b) => a.completedAt - b.completedAt)
  return normalized
}

/**
 * Safely appends a completed focus session only if valid and not already recorded.
 */
export function appendFocusSession(existingSessions, candidate) {
  const normalized = normalizeFocusSession(candidate)
  if (!normalized) return existingSessions

  if (existingSessions.some((session) => session.id === normalized.id)) {
    return existingSessions
  }

  const next = [...existingSessions, normalized]
  next.sort((a, b) => a.completedAt - b.completedAt)
  return next
}

/**
 * Reads persisted completed focus sessions from localStorage.
 * Isolated here so storage can later be replaced with a Spring Boot REST API cleanly.
 */
export function loadFocusSessions() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return []
    }

    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw)
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.sessions)
        ? parsed.sessions
        : []

    return deduplicateFocusSessions(list)
  } catch {
    return []
  }
}

/**
 * Persists completed focus sessions safely to localStorage.
 */
export function saveFocusSessions(sessions) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false
    }

    const payload = {
      version: 1,
      sessions: deduplicateFocusSessions(sessions),
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    return true
  } catch {
    return false
  }
}
