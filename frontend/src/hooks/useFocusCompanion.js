import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  MAX_DAILY_GOAL_HOURS,
  MIN_DAILY_GOAL_HOURS,
  createTaskId,
  getLocalDateKey,
  loadFocusCompanionState,
  saveFocusCompanionState,
} from '../utils/focusStorage'

/**
 * Owns Focus Companion state (tasks, quick notes, daily focus goal, panel state)
 * and persists changes through the isolated focusStorage layer.
 */
export function useFocusCompanion() {
  const [state, setState] = useState(() => loadFocusCompanionState())

  useEffect(() => {
    saveFocusCompanionState(state)
  }, [state])

  const activeTasks = useMemo(
    () => state.tasks.filter((task) => !task.completed),
    [state.tasks]
  )
  const completedTasks = useMemo(
    () => state.tasks.filter((task) => task.completed),
    [state.tasks]
  )

  const totalTasks = state.tasks.length
  const completedCount = completedTasks.length
  const taskProgressPercent =
    totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0

  const todayKey = getLocalDateKey()
  const completedFocusMinutes =
    state.dailyProgress.dateKey === todayKey
      ? state.dailyProgress.completedMinutes
      : 0

  const goalProgressPercent =
    state.dailyGoalMinutes > 0
      ? Math.min(
          100,
          Math.round((completedFocusMinutes / state.dailyGoalMinutes) * 100)
        )
      : 0

  const addTask = useCallback((rawTitle) => {
    const title = typeof rawTitle === 'string' ? rawTitle.trim() : ''
    if (!title) return false

    const nextTask = {
      id: createTaskId(),
      title,
      completed: false,
      createdAt: Date.now(),
    }

    setState((prev) => ({
      ...prev,
      tasks: [nextTask, ...prev.tasks],
    }))
    return true
  }, [])

  const toggleTask = useCallback((taskId) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      ),
    }))
  }, [])

  const deleteTask = useCallback((taskId) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((task) => task.id !== taskId),
    }))
  }, [])

  const setNotes = useCallback((nextNotes) => {
    setState((prev) => ({
      ...prev,
      notes: typeof nextNotes === 'string' ? nextNotes : '',
    }))
  }, [])

  const clearNotes = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notes: '',
    }))
  }, [])

  const setDailyGoalHours = useCallback((rawHours) => {
    const numeric = Number(rawHours)
    if (!Number.isFinite(numeric)) return false
    if (numeric < MIN_DAILY_GOAL_HOURS || numeric > MAX_DAILY_GOAL_HOURS) {
      return false
    }

    setState((prev) => ({
      ...prev,
      dailyGoalMinutes: Math.round(numeric * 60),
    }))
    return true
  }, [])

  // Ready to connect when the timer architecture exposes completed-session events.
  const recordCompletedFocusMinutes = useCallback((minutes) => {
    const numeric = Number(minutes)
    if (!Number.isFinite(numeric) || numeric <= 0) return

    const dateKey = getLocalDateKey()
    setState((prev) => {
      const currentMinutes =
        prev.dailyProgress.dateKey === dateKey
          ? prev.dailyProgress.completedMinutes
          : 0
      return {
        ...prev,
        dailyProgress: {
          dateKey,
          completedMinutes: currentMinutes + Math.round(numeric),
        },
      }
    })
  }, [])

  const openPanel = useCallback(() => {
    setState((prev) => (prev.isPanelOpen ? prev : { ...prev, isPanelOpen: true }))
  }, [])

  const closePanel = useCallback(() => {
    setState((prev) => (prev.isPanelOpen ? { ...prev, isPanelOpen: false } : prev))
  }, [])

  const togglePanel = useCallback(() => {
    setState((prev) => ({ ...prev, isPanelOpen: !prev.isPanelOpen }))
  }, [])

  return {
    tasks: state.tasks,
    activeTasks,
    completedTasks,
    totalTasks,
    completedCount,
    taskProgressPercent,
    notes: state.notes,
    dailyGoalMinutes: state.dailyGoalMinutes,
    completedFocusMinutes,
    goalProgressPercent,
    isOpen: state.isPanelOpen,
    addTask,
    toggleTask,
    deleteTask,
    setNotes,
    clearNotes,
    setDailyGoalHours,
    recordCompletedFocusMinutes,
    openPanel,
    closePanel,
    togglePanel,
  }
}
