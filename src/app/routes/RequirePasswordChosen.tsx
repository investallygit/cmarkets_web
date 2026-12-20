import { Suspense, type ReactNode } from 'react'
import { useMe, useProfilePreferences } from '@/entities/session'
import { FullScreenStatus } from '../layouts/FullScreenStatus'
import { FirstPasswordPage } from './pages'

/**
 * Inside a session, before the app shell: a user whose password is the temporary one e-mailed when
 * an Admin opened the account chooses another first (ROADMAP decision 128). The shell, its hubs
 * and its screens wait, as the API answers them nothing until then.
 */
export function RequirePasswordChosen({ children }: { children: ReactNode }) {
  const me = useMe()
  // The e-mail came in the profile's language: so does this page.
  useProfilePreferences(me.data)
  if (me.isPending) return <FullScreenStatus kind="loading" />
  if (me.data?.mustChangePassword) {
    return (
      <Suspense fallback={<FullScreenStatus kind="loading" />}>
        <FirstPasswordPage />
      </Suspense>
    )
  }
  // An error too: the shell says it, with its retry.
  return children
}
