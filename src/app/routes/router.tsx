import { Suspense } from 'react'
import { createBrowserRouter } from 'react-router'
import { NotFoundPage, RouteErrorPage } from '@/pages/status'
import { env } from '@/shared/config/env'
import { routes } from '@/shared/routes/paths'
import { SCREENS } from '@/shared/routes/screens'
import type { ScreenRouteHandle } from '@/shared/routes/useCurrentRoute'
import { PanelLoading } from '@/shared/ui/StatusViews'
import { AppShell } from '../layouts/AppShell'
import { FullScreenStatus } from '../layouts/FullScreenStatus'
import { HomeRedirect } from './HomeRedirect'
import {
  HomePage,
  LegalPage,
  LoginPage,
  pageOf,
  PasswordResetPage,
  PublicProfilePage,
  SignUpPage,
  UiKitPage,
  VerifyEmailPage,
} from './pages'
import { RequirePasswordChosen } from './RequirePasswordChosen'
import { RequireSession } from './RequireSession'
import { ScreenRoute } from './ScreenRoute'
import { YasRedirect } from './YasRedirect'

const prototypeRoutes = env.devTools
  ? [
      {
        path: '/_kit',
        element: (
          <Suspense fallback={<PanelLoading />}>
            <UiKitPage />
          </Suspense>
        ),
      },
    ]
  : []

// The home page, the login pages, the public profiles and the legal documents need no session:
// they are outside the app shell, in the brand colours (spec section 8).
const publicRoutes = [
  { path: routes.home, element: <HomePage /> },
  { path: routes.login, element: <LoginPage /> },
  { path: routes.signUp, element: <SignUpPage /> },
  { path: routes.resetPassword, element: <PasswordResetPage /> },
  { path: routes.verifyEmail, element: <VerifyEmailPage /> },
  { path: routes.publicProfile, element: <PublicProfilePage /> },
  { path: routes.terms, element: <LegalPage kind="terms" /> },
  { path: routes.privacy, element: <LegalPage kind="privacy" /> },
].map(({ path, element }) => ({
  path,
  element: <Suspense fallback={<FullScreenStatus kind="loading" />}>{element}</Suspense>,
  errorElement: <RouteErrorPage />,
}))

export const router = createBrowserRouter([
  ...publicRoutes,
  {
    element: (
      <RequireSession>
        <RequirePasswordChosen>
          <AppShell />
        </RequirePasswordChosen>
      </RequireSession>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      {
        // Inside the shell: a screen that fails leaves the menu, which opens another.
        errorElement: <RouteErrorPage />,
        children: [
          { path: routes.app, element: <HomeRedirect /> },
          { path: routes.bondCalculatorLegacy, element: <YasRedirect /> },
          ...SCREENS.map((screen) => ({
            path: screen.routePattern ?? screen.path,
            element: <ScreenRoute screen={screen} page={pageOf(screen)} />,
            handle: { screen } satisfies ScreenRouteHandle,
          })),
          ...prototypeRoutes,
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
