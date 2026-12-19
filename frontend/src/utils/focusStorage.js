const STORAGE_KEY = 'dhyanflow.focusCompanion.v1'

export const DEFAULT_DAILY_GOAL_MINUTES = 120
export const MIN_DAILY_GOAL_HOURS = 0.5
export const MAX_DAILY_GOAL_HOURS = 16

/**
 * Returns today's date key in the user's local timezone (YYYY-MM-DD).
 */
export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function createDefaultFocusCompanionState() {
  return {
    tasks: [],
    notes: '',
    dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES,
    dailyProgress: {
      dateKey: getLocalDateKey(),
      completedMinutes: 0,
    },
    isPanelOpen: false,
  }
}

function normalizeTask(item) {
  if (!item || typeof item !== 'object') return null
  if (typeof item.id !== 'string' || !item.id.trim()) return null
  if (typeof item.title !== 'string' || !item.title.trim()) return null

  return {
    id: item.id,
    title: item.title.trim(),
    completed: Boolean(item.completed),
    createdAt:
      typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
        ? item.createdAt
        : Date.now(),
  }
}

function normalizeDailyGoalMinutes(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_DAILY_GOAL_MINUTES
  }
  const min = MIN_DAILY_GOAL_HOURS * 60
  const max = MAX_DAILY_GOAL_HOURS * 60
  return Math.round(Math.min(max, Math.max(min, value)))
}

function normalizeDailyProgress(progress) {
  const today = getLocalDateKey()
  if (!progress || typeof progress !== 'object') {
    return { dateKey: today, completedMinutes: 0 }
  }

  // Automatically start fresh each new local calendar day while preserving the goal.
  if (progress.dateKey !== today) {
    return { dateKey: today, completedMinutes: 0 }
  }

  const minutes =
    typeof progress.completedMinutes === 'number' &&
    Number.isFinite(progress.completedMinutes) &&
    progress.completedMinutes >= 0
      ? Math.round(progress.completedMinutes)
      : 0

  return { dateKey: today, completedMinutes: minutes }
}

/**
 * Safely reads and normalizes Focus Companion data from localStorage.
 * Isolated here so persistence can later swap to a Spring Boot REST API cleanly.
 */
export function loadFocusCompanionState() {
  const fallback = createDefaultFocusCompanionState()

  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback
    }

    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback

    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return fallback
    }

    const tasks = Array.isArray(parsed.tasks)
      ? parsed.tasks.map(normalizeTask).filter(Boolean)
      : []

    return {
      tasks,
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
      dailyGoalMinutes: normalizeDailyGoalMinutes(parsed.dailyGoalMinutes),
      dailyProgress: normalizeDailyProgress(parsed.dailyProgress),
      isPanelOpen: Boolean(parsed.isPanelOpen),
    }
  } catch {
    return fallback
  }
}

/**
 * Persists Focus Companion state safely to localStorage.
 */
export function saveFocusCompanionState(state) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function createTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function formatFocusDuration(minutes) {
  const safe = Math.max(0, Math.round(minutes))
  if (safe < 60) return `${safe}m`
  const hours = Math.floor(safe / 60)
  const remainder = safe % 60
  return remainder === 0 ? `${hours}h` : `${hours}h ${remainder}m`
}
