import { getLocalDateKey } from './focusSessionStorage.js'

const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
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

function startOfLocalDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function addLocalDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

function startOfLocalWeekMonday(date) {
  const dayStart = startOfLocalDay(date)
  // JS getDay(): Sunday=0, Monday=1 ... Saturday=6 -> shift to Monday=0
  const offset = (dayStart.getDay() + 6) % 7
  return addLocalDays(dayStart, -offset)
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function formatDayMonth(date) {
  return `${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`
}

/**
 * Formats seconds into a readable focus duration (e.g. "2h 15m", "25m", "45s", "0m").
 */
export function formatDuration(totalSeconds) {
  const safe = Math.max(0, Math.round(Number(totalSeconds) || 0))
  if (safe === 0) return '0m'
  if (safe < 60) return `${safe}s`

  const totalMinutes = Math.round(safe / 60)
  if (totalMinutes < 60) return `${totalMinutes}m`

  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`
}

/**
 * Formats seconds into compact chart axis labels (e.g. "0m", "25m", "1.5h", "2h").
 */
export function formatCompactMinutes(totalSeconds) {
  const minutes = Math.max(0, (Number(totalSeconds) || 0) / 60)
  if (minutes === 0) return '0m'
  if (minutes < 60) return `${Math.round(minutes)}m`
  const hours = minutes / 60
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`
}

function buildMonthWeekBuckets(year, monthIndex) {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const buckets = []
  let startDay = 1
  let weekNumber = 1

  while (startDay <= daysInMonth) {
    const startDate = new Date(year, monthIndex, startDay)
    const dayOfWeekMonday = (startDate.getDay() + 6) % 7
    const daysUntilSunday = 6 - dayOfWeekMonday
    const endDay = Math.min(daysInMonth, startDay + daysUntilSunday)
    const endDate = new Date(year, monthIndex, endDay)

    buckets.push({
      key: `${year}-${String(monthIndex + 1).padStart(2, '0')}-w${weekNumber}`,
      label: `W${weekNumber}`,
      fullLabel:
        startDay === endDay
          ? `Week ${weekNumber} · ${formatDayMonth(startDate)}`
          : `Week ${weekNumber} · ${formatDayMonth(startDate)}–${endDay}`,
      startDateKey: getLocalDateKey(startDate),
      endDateKey: getLocalDateKey(endDate),
      totalSeconds: 0,
      sessionCount: 0,
    })

    startDay = endDay + 1
    weekNumber += 1
  }

  return buckets
}

/**
 * Pure aggregation computing every metric, series, and insight from real completed sessions.
 * Never fabricates or extrapolates missing data.
 */
export function computeFocusStatistics(
  sessions,
  { dailyGoalMinutes = 120, now = new Date() } = {}
) {
  const safeSessions = Array.isArray(sessions) ? sessions : []
  const nowDate = now instanceof Date ? now : new Date(now)
  const todayKey = getLocalDateKey(nowDate)
  const weekStart = startOfLocalWeekMonday(nowDate)
  const year = nowDate.getFullYear()
  const monthIndex = nowDate.getMonth()
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}`

  // Group all sessions by local dateKey once.
  const byDateKey = new Map()
  let totalSecondsAll = 0
  let longestSession = null

  for (const session of safeSessions) {
    totalSecondsAll += session.durationSeconds

    const existing = byDateKey.get(session.dateKey)
    if (existing) {
      existing.totalSeconds += session.durationSeconds
      existing.sessionCount += 1
    } else {
      byDateKey.set(session.dateKey, {
        dateKey: session.dateKey,
        totalSeconds: session.durationSeconds,
        sessionCount: 1,
      })
    }

    if (
      !longestSession ||
      session.durationSeconds > longestSession.durationSeconds ||
      (session.durationSeconds === longestSession.durationSeconds &&
        session.completedAt > longestSession.completedAt)
    ) {
      longestSession = session
    }
  }

  const totalCompletedSessions = safeSessions.length
  const averageSessionSeconds =
    totalCompletedSessions > 0
      ? Math.round(totalSecondsAll / totalCompletedSessions)
      : null

  // Today metrics
  const todayBucket = byDateKey.get(todayKey)
  const todayFocusSeconds = todayBucket ? todayBucket.totalSeconds : 0
  const todaySessionsCount = todayBucket ? todayBucket.sessionCount : 0

  // Current week (Monday - Sunday) daily series
  const dailyWeekSeries = WEEKDAY_SHORT.map((label, index) => {
    const date = addLocalDays(weekStart, index)
    const key = getLocalDateKey(date)
    const bucket = byDateKey.get(key)
    return {
      key,
      label,
      fullLabel: `${label}, ${formatDayMonth(date)}`,
      isToday: key === todayKey,
      totalSeconds: bucket ? bucket.totalSeconds : 0,
      sessionCount: bucket ? bucket.sessionCount : 0,
    }
  })

  const weekFocusSeconds = dailyWeekSeries.reduce(
    (sum, item) => sum + item.totalSeconds,
    0
  )
  const weekSessionsCount = dailyWeekSeries.reduce(
    (sum, item) => sum + item.sessionCount,
    0
  )

  // Current month weekly buckets
  const monthlyWeeklySeries = buildMonthWeekBuckets(year, monthIndex)
  for (const session of safeSessions) {
    if (!session.dateKey.startsWith(monthPrefix)) continue
    const targetBucket = monthlyWeeklySeries.find(
      (bucket) =>
        session.dateKey >= bucket.startDateKey &&
        session.dateKey <= bucket.endDateKey
    )
    if (targetBucket) {
      targetBucket.totalSeconds += session.durationSeconds
      targetBucket.sessionCount += 1
    }
  }

  const monthFocusSeconds = monthlyWeeklySeries.reduce(
    (sum, item) => sum + item.totalSeconds,
    0
  )

  // Last 6 calendar months (including current) for Monthly sessions trend
  const monthlyTrendSeries = []
  for (let offset = 5; offset >= 0; offset -= 1) {
    const monthDate = new Date(year, monthIndex - offset, 1)
    const mYear = monthDate.getFullYear()
    const mIdx = monthDate.getMonth()
    const prefix = `${mYear}-${String(mIdx + 1).padStart(2, '0')}`
    monthlyTrendSeries.push({
      key: prefix,
      label: MONTH_SHORT[mIdx],
      fullLabel: `${MONTH_LONG[mIdx]} ${mYear}`,
      totalSeconds: 0,
      sessionCount: 0,
    })
  }

  for (const session of safeSessions) {
    const monthKey = session.dateKey.slice(0, 7)
    const bucket = monthlyTrendSeries.find((item) => item.key === monthKey)
    if (bucket) {
      bucket.totalSeconds += session.durationSeconds
      bucket.sessionCount += 1
    }
  }

  // Most productive day across all recorded history
  let mostProductiveDay = null
  for (const bucket of byDateKey.values()) {
    const isBetter =
      !mostProductiveDay ||
      bucket.totalSeconds > mostProductiveDay.totalSeconds ||
      (bucket.totalSeconds === mostProductiveDay.totalSeconds &&
        bucket.sessionCount > mostProductiveDay.sessionCount) ||
      (bucket.totalSeconds === mostProductiveDay.totalSeconds &&
        bucket.sessionCount === mostProductiveDay.sessionCount &&
        bucket.dateKey > mostProductiveDay.dateKey)

    if (isBetter) {
      mostProductiveDay = bucket
    }
  }

  const formattedMostProductiveDay = mostProductiveDay
    ? {
        ...mostProductiveDay,
        label: formatDayMonth(parseDateKey(mostProductiveDay.dateKey)),
        weekday:
          WEEKDAY_SHORT[(parseDateKey(mostProductiveDay.dateKey).getDay() + 6) % 7],
      }
    : null

  const formattedLongestSession = longestSession
    ? {
        id: longestSession.id,
        durationSeconds: longestSession.durationSeconds,
        dateKey: longestSession.dateKey,
        label: formatDayMonth(parseDateKey(longestSession.dateKey)),
      }
    : null

  const goalSeconds = Math.max(0, Math.round(dailyGoalMinutes * 60))
  const goalPercent =
    goalSeconds > 0
      ? Math.min(100, Math.round((todayFocusSeconds / goalSeconds) * 100))
      : 0

  return {
    overview: {
      todayFocusSeconds,
      todaySessionsCount,
      averageSessionSeconds,
      weekFocusSeconds,
      weekSessionsCount,
      monthFocusSeconds,
      monthLabel: `${MONTH_LONG[monthIndex]} ${year}`,
      weekRangeLabel: `${formatDayMonth(weekStart)} – ${formatDayMonth(addLocalDays(weekStart, 6))}`,
    },
    charts: {
      dailyWeekSeries,
      monthlyWeeklySeries,
      sessionsOverTime: {
        daily: dailyWeekSeries,
        weekly: monthlyWeeklySeries,
        monthly: monthlyTrendSeries,
      },
    },
    insights: {
      mostProductiveDay: formattedMostProductiveDay,
      totalCompletedSessions,
      longestSession: formattedLongestSession,
      dailyGoal: {
        goalMinutes: dailyGoalMinutes,
        completedSeconds: todayFocusSeconds,
        completedMinutes: Math.round(todayFocusSeconds / 60),
        percent: goalPercent,
        isMet: goalSeconds > 0 && todayFocusSeconds >= goalSeconds,
      },
    },
  }
}
