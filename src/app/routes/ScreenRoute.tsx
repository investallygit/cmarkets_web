import { Suspense, type ComponentType } from 'react'
import { Navigate, useLocation } from 'react-router'
import { canAccessScreen, lockedModule, ModuleLocked, useCurrentUser } from '@/entities/session'
import { ForbiddenPage } from '@/pages/status'
import { isAfterLogin, routes } from '@/shared/routes/paths'
import type { ScreenDefinition, ScreenProps } from '@/shared/routes/screens'
import { PanelLoading } from '@/shared/ui/StatusViews'

interface ScreenRouteProps {
  screen: ScreenDefinition
  page: ComponentType<ScreenProps>
}

export function ScreenRoute({ screen, page: Page }: ScreenRouteProps) {
  const user = useCurrentUser()
  const location = useLocation()
  const allowed = canAccessScreen(user, screen)
  // A screen outside the user's plan offers the plans instead (spec section 6).
  const locked = allowed ? lockedModule(user, screen) : null
  // A login goes back to the page asked for, which a logout keeps in the login's address: maybe the
  // last account's page, closed to the account now logged in or outside its plan. It starts at home.
  if ((!allowed || locked) && isAfterLogin(location.state)) {
    return <Navigate to={routes.app} replace />
  }
  if (!allowed) return <ForbiddenPage />
  if (locked) return <ModuleLocked module={locked} />

  return (
    <Suspense fallback={<PanelLoading />}>
      {/* Several screens share the placeholder page: the key gives each its own state. */}
      <Page key={screen.id} screenId={screen.id} />
    </Suspense>
  )
}
