import { useEffect, useState } from 'react'
import { useRestoreSession } from '../api/auth'
import { useSessionState } from './useSessionState'

export type VisitorStatus = 'pending' | 'anonymous' | 'authenticated'

/**
 * How long the calls to action wait for the session before inviting to log in: long enough for an
 * answer of a server awake, so that nothing moves; not as long as a server starting up, which a
 * visitor would take for a page without a way in.
 */
export const VISITOR_PATIENCE_MS = 1000

/**
 * Whether the visitor of a page open without login, the home page or a public profile, is logged
 * in in this browser: the refresh cookie of the last login says so. Until it answers, for a
 * second at most, the calls to action wait; then, or without it, they invite to the trial and the
 * login, and turn to the terminal once the session is back. A login meanwhile finds the session
 * and opens the terminal.
 */
export function useVisitorStatus(): VisitorStatus {
  const { status } = useSessionState()
  const restore = useRestoreSession(status === 'unknown')
  const waiting = status === 'unknown' && !restore.isError
  const [patient, setPatient] = useState(true)
  useEffect(() => {
    if (!waiting) return
    const timer = window.setTimeout(() => setPatient(false), VISITOR_PATIENCE_MS)
    return () => window.clearTimeout(timer)
  }, [waiting])
  if (status === 'authenticated') return 'authenticated'
  return waiting && patient ? 'pending' : 'anonymous'
}
