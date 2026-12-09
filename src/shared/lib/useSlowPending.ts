import { useEffect, useState } from 'react'

/**
 * How long a request may take before the page says why it waits: a server awake answers well
 * within it, one starting after a quiet while takes longer (the pre-production's App Service
 * sleeps after 20 minutes without a request), and a button busy that long looks stuck.
 */
export const SLOW_ANSWER_MS = 5000

/** True once `pending` has lasted `afterMs`, false again as soon as it ends. */
export function useSlowPending(pending: boolean, afterMs = SLOW_ANSWER_MS): boolean {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(() => setSlow(true), afterMs)
    return () => {
      window.clearTimeout(timer)
      setSlow(false)
    }
  }, [pending, afterMs])
  return pending && slow
}
