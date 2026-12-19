import { useCallback, useEffect, useRef, useState } from 'react'
import { DEFAULT_MODE, TIMER_MODES, formatTime } from '../utils/timerConstants'

const TICK_INTERVAL_MS = 200

/**
 * Manages a timestamp-accurate Pomodoro countdown timer.
 * Uses Date.now() deadlines instead of blindly subtracting 1 second per tick
 * so the timer stays accurate even when the browser throttles background tabs.
 */
export function usePomodoroTimer(initialMode = DEFAULT_MODE) {
  const [mode, setMode] = useState(initialMode)
  const [remainingMs, setRemainingMs] = useState(
    () => TIMER_MODES[initialMode].durationSeconds * 1000
  )
  // Possible statuses: 'idle' | 'running' | 'paused' | 'completed'
  const [status, setStatus] = useState('idle')

  // Holds the exact timestamp (ms) when the current countdown should hit zero.
  // Stored in a ref so updating it does not trigger unnecessary re-renders.
  const endTimeRef = useRef(null)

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

    endTimeRef.current = Date.now() + durationToRun
    setRemainingMs(durationToRun)
    setStatus('running')
  }, [remainingMs, status, totalMs])

  const pause = useCallback(() => {
    if (status !== 'running' || endTimeRef.current === null) return

    const nextRemaining = Math.max(0, endTimeRef.current - Date.now())
    endTimeRef.current = null
    setRemainingMs(nextRemaining)
    setStatus(nextRemaining === 0 ? 'completed' : 'paused')
  }, [status])

  const resume = useCallback(() => {
    if (status !== 'paused' || remainingMs <= 0) return

    endTimeRef.current = Date.now() + remainingMs
    setStatus('running')
  }, [remainingMs, status])

  const reset = useCallback(() => {
    endTimeRef.current = null
    setRemainingMs(totalMs)
    setStatus('idle')
  }, [totalMs])

  const selectMode = useCallback((nextModeId) => {
    const nextMode = TIMER_MODES[nextModeId]
    if (!nextMode) return

    endTimeRef.current = null
    setMode(nextModeId)
    setRemainingMs(nextMode.durationSeconds * 1000)
    setStatus('idle')
  }, [])

  // Drives the countdown while running by comparing Date.now() to endTimeRef.
  useEffect(() => {
    if (status !== 'running') return

    const syncRemainingTime = () => {
      if (endTimeRef.current === null) return

      const nextRemaining = Math.max(0, endTimeRef.current - Date.now())
      setRemainingMs(nextRemaining)

      if (nextRemaining === 0) {
        endTimeRef.current = null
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
  }, [status])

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
