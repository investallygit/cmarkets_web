import type { AccountType } from './contracts'

/** The tab's own: another tab, or the same after the browser closed, opens on the user's own type. */
const STORAGE_KEY = 'cmarket.viewAs'

/** The request header that asks CMarket.Api to answer as the account type viewed (ViewAsGuard). */
export const VIEW_AS_HEADER = 'X-View-As'

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    // Storage blocked by the browser's settings: no view as another type.
    return null
  }
}

/**
 * The account type an Admin or a Data admin views CMarkets as, in this tab (ROADMAP step 89): every
 * request then names it, and the server answers that type's permissions, read only. Null for the
 * user's own type.
 */
export function getViewAs(): AccountType | null {
  return (storage()?.getItem(STORAGE_KEY) as AccountType | null) ?? null
}

/** Starts (a type) or ends (null) viewing as another type; the caller reloads the app after it. */
export function setViewAs(accountType: AccountType | null) {
  const store = storage()
  if (!store) return
  if (accountType) store.setItem(STORAGE_KEY, accountType)
  else store.removeItem(STORAGE_KEY)
}
