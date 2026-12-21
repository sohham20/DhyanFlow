import { useCallback, useEffect, useState } from 'react'
import {
  appendFocusSession,
  loadFocusSessions,
  saveFocusSessions,
} from '../utils/focusSessionStorage'

/**
 * Owns persisted completed Pomodoro focus session history.
 * Ready to swap localStorage reads/writes for a Spring Boot + MySQL API later.
 */
export function useFocusSessions() {
  const [sessions, setSessions] = useState(() => loadFocusSessions())

  useEffect(() => {
    saveFocusSessions(sessions)
  }, [sessions])

  const recordCompletedSession = useCallback((sessionCandidate) => {
    setSessions((prev) => appendFocusSession(prev, sessionCandidate))
  }, [])

  return {
    sessions,
    recordCompletedSession,
  }
}
