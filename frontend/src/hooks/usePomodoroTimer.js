import { useCallback, useEffect, useRef, useState } from 'react'
import { createSessionId } from '../utils/focusSessionStorage'
import { DEFAULT_MODE, TIMER_MODES, formatTime } from '../utils/timerConstants'

const TICK_INTERVAL_MS = 200

/**
 * Manages a timestamp-accurate Pomodoro countdown timer.
 * Uses Date.now() deadlines instead of blindly subtracting 1 second per tick
 * so the timer stays accurate even when the browser throttles background tabs.
 *
 * Optional `onFocusSessionComplete` fires strictly once when a real Focus
 * session reaches zero — excluding breaks, paused time, and incomplete resets.
 */
export function usePomodoroTimer(
  initialMode = DEFAULT_MODE,
  options = {}
) {
  const { onFocusSessionComplete } = options
  const [mode, setMode] = useState(initialMode)
  const [remainingMs, setRemainingMs] = useState(
    () => TIMER_MODES[initialMode].durationSeconds * 1000
  )
  // Possible statuses: 'idle' | 'running' | 'paused' | 'completed'
  const [status, setStatus] = useState('idle')

  // Holds the exact timestamp (ms) when the current countdown should hit zero.
  // Stored in a ref so updating it does not trigger unnecessary re-renders.
  const endTimeRef = useRef(null)
  const modeRef = useRef(mode)
  const activeSessionRef = useRef(null)
  const lastRecordedSessionIdRef = useRef(null)
  const onFocusSessionCompleteRef = useRef(onFocusSessionComplete)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    onFocusSessionCompleteRef.current = onFocusSessionComplete
  }, [onFocusSessionComplete])

  const finalizeActiveFocusSession = useCallback((now, deadlineMs) => {
    const session = activeSessionRef.current
    activeSessionRef.current = null

    if (!session || modeRef.current !== 'focus') return
    if (lastRecordedSessionIdRef.current === session.id) return

    const effectiveEndMs =
      typeof deadlineMs === 'number' && Number.isFinite(deadlineMs)
        ? Math.min(now, deadlineMs)
        : now

    const segmentMs =
      session.segmentStartedAt !== null
        ? Math.max(0, effectiveEndMs - session.segmentStartedAt)
        : 0

    const maxPlannedMs = session.plannedSeconds * 1000
    const actualActiveMs = Math.min(
      maxPlannedMs,
      Math.max(0, session.activeElapsedMs + segmentMs)
    )
    const durationSeconds = Math.round(actualActiveMs / 1000)

    if (durationSeconds <= 0) return

    lastRecordedSessionIdRef.current = session.id
    onFocusSessionCompleteRef.current?.({
      id: session.id,
      mode: 'focus',
      status: 'completed',
      startedAt: session.startedAt,
      completedAt: effectiveEndMs,
      durationSeconds,
      plannedSeconds: session.plannedSeconds,
    })
  }, [])

  const currentMode = TIMER_MODES[mode]
  const totalMs = currentMode.durationSeconds * 1000
  const remainingSeconds = Math.ceil(remainingMs / 1000)
  const formattedTime = formatTime(remainingSeconds)

  // Progress goes from 0 (just started) to 1 (completed).
  const progress =
    totalMs > 0 ? Math.min(1, Math.max(0, 1 - remainingMs / totalMs)) : 0

  const start = useCallback(() => {
    const durationToRun = status === 'completed' ? totalMs : remainingMs
    if (durationToRun <= 0) return

    const now = Date.now()
    endTimeRef.current = now + durationToRun

    if (mode === 'focus') {
      activeSessionRef.current = {
        id: createSessionId(),
        startedAt: now,
        plannedSeconds: Math.round(durationToRun / 1000),
        activeElapsedMs: 0,
        segmentStartedAt: now,
      }
    } else {
      activeSessionRef.current = null
    }

    setRemainingMs(durationToRun)
    setStatus('running')
  }, [mode, remainingMs, status, totalMs])

  const pause = useCallback(() => {
    if (status !== 'running' || endTimeRef.current === null) return

    const now = Date.now()
    const deadlineMs = endTimeRef.current
    const nextRemaining = Math.max(0, deadlineMs - now)
    endTimeRef.current = null

    if (nextRemaining === 0) {
      finalizeActiveFocusSession(now, deadlineMs)
      setRemainingMs(0)
      setStatus('completed')
      return
    }

    if (
      activeSessionRef.current &&
      activeSessionRef.current.segmentStartedAt !== null
    ) {
      activeSessionRef.current.activeElapsedMs += Math.max(
        0,
        now - activeSessionRef.current.segmentStartedAt
      )
      activeSessionRef.current.segmentStartedAt = null
    }

    setRemainingMs(nextRemaining)
    setStatus('paused')
  }, [finalizeActiveFocusSession, status])

  const resume = useCallback(() => {
    if (status !== 'paused' || remainingMs <= 0) return

    const now = Date.now()
    endTimeRef.current = now + remainingMs

    if (mode === 'focus' && activeSessionRef.current) {
      activeSessionRef.current.segmentStartedAt = now
    }

    setStatus('running')
  }, [mode, remainingMs, status])

  const reset = useCallback(() => {
    endTimeRef.current = null
    activeSessionRef.current = null
    setRemainingMs(totalMs)
    setStatus('idle')
  }, [totalMs])

  const selectMode = useCallback((nextModeId) => {
    const nextMode = TIMER_MODES[nextModeId]
    if (!nextMode) return

    endTimeRef.current = null
    activeSessionRef.current = null
    setMode(nextModeId)
    setRemainingMs(nextMode.durationSeconds * 1000)
    setStatus('idle')
  }, [])

  // Drives the countdown while running by comparing Date.now() to endTimeRef.
  useEffect(() => {
    if (status !== 'running') return

    const syncRemainingTime = () => {
      if (endTimeRef.current === null) return

      const now = Date.now()
      const deadlineMs = endTimeRef.current
      const nextRemaining = Math.max(0, deadlineMs - now)
      setRemainingMs(nextRemaining)

      if (nextRemaining === 0) {
        endTimeRef.current = null
        finalizeActiveFocusSession(now, deadlineMs)
        setStatus('completed')
      }
    }

    syncRemainingTime()
    const intervalId = window.setInterval(syncRemainingTime, TICK_INTERVAL_MS)

    // Resync immediately whenever the user switches back to this tab.
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        syncRemainingTime()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [finalizeActiveFocusSession, status])

  // Show the live countdown in the browser tab title while active.
  useEffect(() => {
    if (status === 'idle') {
      document.title = 'DhyanFlow'
      return
    }

    if (status === 'completed') {
      document.title = `Done · ${currentMode.label} — DhyanFlow`
      return
    }

    document.title = `${formattedTime} · ${currentMode.label} — DhyanFlow`
  }, [currentMode.label, formattedTime, status])

  return {
    mode,
    currentMode,
    status,
    remainingSeconds,
    formattedTime,
    progress,
    isRunning: status === 'running',
    isPaused: status === 'paused',
    isCompleted: status === 'completed',
    start,
    pause,
    resume,
    reset,
    selectMode,
  }
}
