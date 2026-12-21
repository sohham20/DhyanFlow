import { getLocalDateKey } from '../../utils/focusSessionStorage.js'

const MONTH_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

const ENV_LABELS = {
  plain: 'Plain',
  snowfall: 'Snowfall',
  rainfall: 'Rainfall',
  midnight: 'Midnight',
  aurora: 'Aurora Lights',
}

export function getEnvironmentLabel(envId) {
  return ENV_LABELS[envId] || 'Plain'
}

export function formatClockTime(epochMs) {
  const date = new Date(epochMs)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

/**
 * Computes total real focus seconds across all recorded sessions.
 */
export function getAllTimeFocusSeconds(sessions) {
  if (!Array.isArray(sessions)) return 0
  return sessions.reduce((sum, s) => sum + (Number(s.durationSeconds) || 0), 0)
}

/**
 * Returns today's real completed Focus sessions ordered chronologically.
 */
export function getTodaySessions(sessions, now = new Date()) {
  if (!Array.isArray(sessions)) return []
  const todayKey = getLocalDateKey(now)
  return sessions
    .filter((s) => s.dateKey === todayKey)
    .sort((a, b) => a.startedAt - b.startedAt)
}

/**
 * Builds a Monday-first calendar grid for the current local month,
 * populated strictly from real recorded Focus sessions.
 */
export function buildMonthlyCalendarGrid(sessions, now = new Date()) {
  const safeSessions = Array.isArray(sessions) ? sessions : []
  const year = now.getFullYear()
  const monthIndex = now.getMonth()
  const todayKey = getLocalDateKey(now)
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}`
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()

  // First day offset in Monday-first week (Mon=0 ... Sun=6)
  const firstDay = new Date(year, monthIndex, 1)
  const leadingEmptyDays = (firstDay.getDay() + 6) % 7

  const totalsByDate = new Map()
  for (const session of safeSessions) {
    if (!session.dateKey.startsWith(monthPrefix)) continue
    const existing = totalsByDate.get(session.dateKey)
    if (existing) {
      existing.totalSeconds += session.durationSeconds
      existing.sessionCount += 1
    } else {
      totalsByDate.set(session.dateKey, {
        totalSeconds: session.durationSeconds,
        sessionCount: 1,
      })
    }
  }

  const cells = []
  for (let i = 0; i < leadingEmptyDays; i += 1) {
    cells.push({ type: 'empty', key: `lead-${i}` })
  }

  let activeDays = 0
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, monthIndex, day)
    const dateKey = getLocalDateKey(date)
    const data = totalsByDate.get(dateKey)
    const totalSeconds = data ? data.totalSeconds : 0
    const sessionCount = data ? data.sessionCount : 0
    if (totalSeconds > 0) activeDays += 1

    const isFuture = dateKey > todayKey
    // Real intensity tiers: 0 none, 1 <25m, 2 25-49m, 3 50-99m, 4 100m+
    let level = 0
    if (totalSeconds >= 100 * 60) level = 4
    else if (totalSeconds >= 50 * 60) level = 3
    else if (totalSeconds >= 25 * 60) level = 2
    else if (totalSeconds > 0) level = 1

    cells.push({
      type: 'day',
      key: dateKey,
      day,
      dateKey,
      label: `${MONTH_SHORT[monthIndex]} ${day}`,
      totalSeconds,
      sessionCount,
      level,
      isToday: dateKey === todayKey,
      isFuture,
    })
  }

  return {
    monthLabel: `${MONTH_LONG[monthIndex]} ${year}`,
    daysInMonth,
    activeDays,
    cells,
  }
}
