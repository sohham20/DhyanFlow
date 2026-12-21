import { useCallback, useEffect, useRef, useState } from 'react'
import { createSessionId } from '../utils/focusSessionStorage'
import {
  DEFAULT_MODE,
  TIMER_MODES,
  formatTime,
  getNextTimerTransition,
} from '../utils/timerConstants'
import {
  clearTimerState,
  loadTimerState,
  resolveRestoredTimerState,
  saveTimerState,
} from '../utils/timerStateStorage'

const TICK_INTERVAL_MS = 200

/**
 * Manages a timestamp-accurate Pomodoro countdown timer with active-state
 * persistence across browser refreshes and tab closures.
 *
 * Uses Date.now() deadlines instead of blindly subtracting 1 second per tick
 * so the timer stays accurate when backgrounded, refreshed, or reopened.
 */
export function usePomodoroTimer(initialMode = DEFAULT_MODE, options = {}) {
  const {
    onFocusSessionComplete,
    durations,
    sessionsBeforeLongBreak = 4,
    autoSkipBreaks = false,
    autoStartNext = false,
  } = options

  const resolvedDurations = {
    focus: durations?.focus ?? TIMER_MODES.focus.durationSeconds,
    shortBreak: durations?.shortBreak ?? TIMER_MODES.shortBreak.durationSeconds,
    longBreak: durations?.longBreak ?? TIMER_MODES.longBreak.durationSeconds,
  }

  // Resolve persisted snapshot once on mount (pure — no storage writes or callbacks here).
  const [restoredState] = useState(() => {
    const persisted = loadTimerState()
    if (!persisted) return null
    return resolveRestoredTimerState(persisted, {
      now: Date.now(),
      durations: {
        focus: durations?.focus ?? TIMER_MODES.focus.durationSeconds,
        shortBreak:
          durations?.shortBreak ?? TIMER_MODES.shortBreak.durationSeconds,
        longBreak:
          durations?.longBreak ?? TIMER_MODES.longBreak.durationSeconds,
      },
      sessionsBeforeLongBreak,
      autoSkipBreaks,
      autoStartNext,
      createId: createSessionId,
    })
  })

  const [mode, setMode] = useState(() => restoredState?.mode ?? initialMode)
  const [remainingMs, setRemainingMs] = useState(
    () =>
      restoredState?.remainingMs ?? resolvedDurations[initialMode] * 1000
  )
  // Snapshot of the active session's total duration so mid-session Settings edits
  // never distort the progress ring or unexpectedly reset a running timer.
  const [sessionTotalMs, setSessionTotalMs] = useState(
    () =>
      restoredState?.sessionTotalMs ?? resolvedDurations[initialMode] * 1000
  )
  // Possible statuses: 'idle' | 'running' | 'paused' | 'completed'
  const [status, setStatus] = useState(() => restoredState?.status ?? 'idle')

  const endTimeRef = useRef(restoredState?.endTimeMs ?? null)
  const modeRef = useRef(restoredState?.mode ?? initialMode)
  const statusRef = useRef(restoredState?.status ?? 'idle')
  const remainingMsRef = useRef(
    restoredState?.remainingMs ?? resolvedDurations[initialMode] * 1000
  )
  const sessionTotalMsRef = useRef(
    restoredState?.sessionTotalMs ?? resolvedDurations[initialMode] * 1000
  )
  const activeSessionRef = useRef(restoredState?.activeSession ?? null)
  const lastRecordedSessionIdRef = useRef(null)
  const completedFocusCycleRef = useRef(
    restoredState?.completedFocusCount ?? 0
  )
  const didHandleRestoreSideEffectsRef = useRef(false)

  const durationsRef = useRef(resolvedDurations)
  const sessionsBeforeLongBreakRef = useRef(sessionsBeforeLongBreak)
  const autoSkipBreaksRef = useRef(autoSkipBreaks)
  const autoStartNextRef = useRef(autoStartNext)
  const onFocusSessionCompleteRef = useRef(onFocusSessionComplete)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    statusRef.current = status
  }, [status])

  useEffect(() => {
    remainingMsRef.current = remainingMs
  }, [remainingMs])

  useEffect(() => {
    sessionTotalMsRef.current = sessionTotalMs
  }, [sessionTotalMs])

  useEffect(() => {
    durationsRef.current = {
      focus: durations?.focus ?? TIMER_MODES.focus.durationSeconds,
      shortBreak:
        durations?.shortBreak ?? TIMER_MODES.shortBreak.durationSeconds,
      longBreak: durations?.longBreak ?? TIMER_MODES.longBreak.durationSeconds,
    }
  }, [durations?.focus, durations?.longBreak, durations?.shortBreak])

  useEffect(() => {
    sessionsBeforeLongBreakRef.current = Math.max(1, sessionsBeforeLongBreak)
  }, [sessionsBeforeLongBreak])

  useEffect(() => {
    autoSkipBreaksRef.current = Boolean(autoSkipBreaks)
  }, [autoSkipBreaks])

  useEffect(() => {
    autoStartNextRef.current = Boolean(autoStartNext)
  }, [autoStartNext])

  useEffect(() => {
    onFocusSessionCompleteRef.current = onFocusSessionComplete
  }, [onFocusSessionComplete])

  // Apply restore side effects (expired session recording & storage sync) strictly once.
  useEffect(() => {
    if (!restoredState || didHandleRestoreSideEffectsRef.current) return
    didHandleRestoreSideEffectsRef.current = true

    if (restoredState.completedSessionToRecord) {
      const record = restoredState.completedSessionToRecord
      if (lastRecordedSessionIdRef.current !== record.id) {
        lastRecordedSessionIdRef.current = record.id
        onFocusSessionCompleteRef.current?.(record)
      }
    }

    if (restoredState.shouldClearStorage) {
      clearTimerState()
    } else if (restoredState.shouldPersistSnapshot) {
      saveTimerState({
        mode: restoredState.mode,
        status: restoredState.status,
        remainingMs: restoredState.remainingMs,
        sessionTotalMs: restoredState.sessionTotalMs,
        endTimeMs: restoredState.endTimeMs,
        completedFocusCount: restoredState.completedFocusCount,
        activeSession: restoredState.activeSession,
        savedAt: Date.now(),
      })
    }
  }, [restoredState])

  // Flush the latest active snapshot when the tab is hidden or closing.
  useEffect(() => {
    const flushSnapshot = () => {
      const currentStatus = statusRef.current
      if (currentStatus !== 'running' && currentStatus !== 'paused') return

      const now = Date.now()
      const currentEndTime = endTimeRef.current
      const liveRemaining =
        currentStatus === 'running' && currentEndTime !== null
          ? Math.max(0, currentEndTime - now)
          : remainingMsRef.current

      saveTimerState({
        mode: modeRef.current,
        status: currentStatus,
        remainingMs: liveRemaining,
        sessionTotalMs: sessionTotalMsRef.current,
        endTimeMs: currentStatus === 'running' ? currentEndTime : null,
        completedFocusCount: completedFocusCycleRef.current,
        activeSession: activeSessionRef.current,
        savedAt: now,
      })
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        flushSnapshot()
      }
    }

    window.addEventListener('pagehide', flushSnapshot)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('pagehide', flushSnapshot)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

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

  const handleCountdownComplete = useCallback(
    (now, deadlineMs) => {
      // Clear deadline synchronously first so no concurrent tick can double-fire.
      endTimeRef.current = null
      const finishedMode = modeRef.current

      if (finishedMode === 'focus') {
        finalizeActiveFocusSession(now, deadlineMs)
      } else {
        activeSessionRef.current = null
      }

      const {
        nextMode,
        nextCompletedFocusCount,
        shouldAutoStart,
        shouldAdvanceToIdle,
      } = getNextTimerTransition({
        finishedMode,
        completedFocusCount: completedFocusCycleRef.current,
        sessionsBeforeLongBreak: sessionsBeforeLongBreakRef.current,
        autoSkipBreaks: autoSkipBreaksRef.current,
        autoStartNext: autoStartNextRef.current,
        shortBreakSeconds: durationsRef.current.shortBreak,
        longBreakSeconds: durationsRef.current.longBreak,
      })

      completedFocusCycleRef.current = nextCompletedFocusCount

      if (shouldAutoStart) {
        const nextTotalMs = durationsRef.current[nextMode] * 1000
        const startNow = Date.now()
        const nextEndTimeMs = startNow + nextTotalMs
        endTimeRef.current = nextEndTimeMs
        modeRef.current = nextMode
        statusRef.current = 'running'
        sessionTotalMsRef.current = nextTotalMs

        const nextActiveSession =
          nextMode === 'focus'
            ? {
                id: createSessionId(),
                startedAt: startNow,
                plannedSeconds: Math.round(nextTotalMs / 1000),
                activeElapsedMs: 0,
                segmentStartedAt: startNow,
              }
            : null
        activeSessionRef.current = nextActiveSession

        saveTimerState({
          mode: nextMode,
          status: 'running',
          remainingMs: nextTotalMs,
          sessionTotalMs: nextTotalMs,
          endTimeMs: nextEndTimeMs,
          completedFocusCount: nextCompletedFocusCount,
          activeSession: nextActiveSession,
          savedAt: startNow,
        })

        setMode(nextMode)
        setSessionTotalMs(nextTotalMs)
        setRemainingMs(nextTotalMs)
        setStatus('running')
        return
      }

      clearTimerState()

      if (shouldAdvanceToIdle) {
        const nextTotalMs = durationsRef.current[nextMode] * 1000
        modeRef.current = nextMode
        statusRef.current = 'idle'
        sessionTotalMsRef.current = nextTotalMs
        activeSessionRef.current = null
        setMode(nextMode)
        setSessionTotalMs(nextTotalMs)
        setRemainingMs(nextTotalMs)
        setStatus('idle')
        return
      }

      statusRef.current = 'completed'
      setRemainingMs(0)
      setStatus('completed')
    },
    [finalizeActiveFocusSession]
  )

  const currentMode = TIMER_MODES[mode]
  const configuredTotalMs = resolvedDurations[mode] * 1000
  // While idle, always reflect the latest saved duration immediately.
  // While running or paused, keep the snapshot of the active session intact.
  const effectiveRemainingMs =
    status === 'idle' ? configuredTotalMs : remainingMs
  const effectiveTotalMs = status === 'idle' ? configuredTotalMs : sessionTotalMs
  const remainingSeconds = Math.ceil(effectiveRemainingMs / 1000)
  const formattedTime = formatTime(remainingSeconds)

  // Progress goes from 0 (just started) to 1 (completed).
  const progress =
    effectiveTotalMs > 0
      ? Math.min(1, Math.max(0, 1 - effectiveRemainingMs / effectiveTotalMs))
      : 0

  const start = useCallback(() => {
    const durationToRun =
      status === 'completed' || status === 'idle'
        ? configuredTotalMs
        : remainingMs
    if (durationToRun <= 0) return

    const now = Date.now()
    const nextEndTimeMs = now + durationToRun
    endTimeRef.current = nextEndTimeMs
    statusRef.current = 'running'
    sessionTotalMsRef.current = durationToRun

    const nextActiveSession =
      mode === 'focus'
        ? {
            id: createSessionId(),
            startedAt: now,
            plannedSeconds: Math.round(durationToRun / 1000),
            activeElapsedMs: 0,
            segmentStartedAt: now,
          }
        : null
    activeSessionRef.current = nextActiveSession

    saveTimerState({
      mode,
      status: 'running',
      remainingMs: durationToRun,
      sessionTotalMs: durationToRun,
      endTimeMs: nextEndTimeMs,
      completedFocusCount: completedFocusCycleRef.current,
      activeSession: nextActiveSession,
      savedAt: now,
    })

    setSessionTotalMs(durationToRun)
    setRemainingMs(durationToRun)
    setStatus('running')
  }, [configuredTotalMs, mode, remainingMs, status])

  const pause = useCallback(() => {
    if (status !== 'running' || endTimeRef.current === null) return

    const now = Date.now()
    const deadlineMs = endTimeRef.current
    const nextRemaining = Math.max(0, deadlineMs - now)
    endTimeRef.current = null

    if (nextRemaining === 0) {
      handleCountdownComplete(now, deadlineMs)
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

    statusRef.current = 'paused'

    saveTimerState({
      mode: modeRef.current,
      status: 'paused',
      remainingMs: nextRemaining,
      sessionTotalMs: sessionTotalMsRef.current,
      endTimeMs: null,
      completedFocusCount: completedFocusCycleRef.current,
      activeSession: activeSessionRef.current,
      savedAt: now,
    })

    setRemainingMs(nextRemaining)
    setStatus('paused')
  }, [handleCountdownComplete, status])

  const resume = useCallback(() => {
    if (status !== 'paused' || remainingMs <= 0) return

    const now = Date.now()
    const nextEndTimeMs = now + remainingMs
    endTimeRef.current = nextEndTimeMs
    statusRef.current = 'running'

    if (mode === 'focus' && activeSessionRef.current) {
      activeSessionRef.current.segmentStartedAt = now
    }

    saveTimerState({
      mode,
      status: 'running',
      remainingMs,
      sessionTotalMs: sessionTotalMsRef.current,
      endTimeMs: nextEndTimeMs,
      completedFocusCount: completedFocusCycleRef.current,
      activeSession: activeSessionRef.current,
      savedAt: now,
    })

    setStatus('running')
  }, [mode, remainingMs, status])

  const reset = useCallback(() => {
    endTimeRef.current = null
    activeSessionRef.current = null
    statusRef.current = 'idle'
    sessionTotalMsRef.current = configuredTotalMs
    clearTimerState()
    setSessionTotalMs(configuredTotalMs)
    setRemainingMs(configuredTotalMs)
    setStatus('idle')
  }, [configuredTotalMs])

  const selectMode = useCallback((nextModeId) => {
    const nextMode = TIMER_MODES[nextModeId]
    if (!nextMode) return

    const nextTotalMs = durationsRef.current[nextModeId] * 1000
    endTimeRef.current = null
    activeSessionRef.current = null
    modeRef.current = nextModeId
    statusRef.current = 'idle'
    sessionTotalMsRef.current = nextTotalMs
    clearTimerState()
    setMode(nextModeId)
    setSessionTotalMs(nextTotalMs)
    setRemainingMs(nextTotalMs)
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

      if (nextRemaining === 0) {
        handleCountdownComplete(now, deadlineMs)
        return
      }

      setRemainingMs(nextRemaining)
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
  }, [handleCountdownComplete, status])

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
