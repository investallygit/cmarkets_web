import type { AccountType } from '@/shared/api/contracts'
import { setViewAs } from '@/shared/api'
import { routes } from '@/shared/routes/paths'

/**
 * Views CMarkets as another account type (ROADMAP step 89), or as the user's own (null), in this
 * tab: every cache, store and hub subscription depends on the type, so the app reloads from /app,
 * which then opens the type's home screen, as the prototype's account switch does.
 */
export function viewAs(accountType: AccountType | null) {
  setViewAs(accountType)
  window.location.assign(routes.app)
}
