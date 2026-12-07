/** The part of a location the guard reads. */
interface Place {
  pathname: string
  search: string
}

/** The search parameters that start the new request afresh: BS's security, RFQ ORG's draft. */
const ENTRY_PARAMS = ['draft', 'security'] as const

/**
 * Whether a navigation takes the trader away from the request being entered (screen 22c, window
 * ①): another screen, or RFQ Trading on another request (a draft resumed, a security asked for).
 * A parameter taken away is the screen tidying its address, the entry kept.
 */
export function leavesEntry(current: Place, next: Place): boolean {
  if (current.pathname !== next.pathname) return true
  const before = new URLSearchParams(current.search)
  const after = new URLSearchParams(next.search)
  return ENTRY_PARAMS.some((name) => {
    const value = after.get(name)
    return value !== null && value !== '' && value !== before.get(name)
  })
}
