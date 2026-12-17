import { LogOut } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useLogout } from '@/entities/session'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import type { MenuItem } from '@/shared/ui/menu'

/**
 * "Log out" at the end of the user menu, and the dialog that asks first (ROADMAP step 105): this
 * tab and the others go back to the login page once confirmed; Cancel, Escape or the close button
 * keep the session. The dialog is mounted beside the menu, which closes on the choice.
 */
export function useLogoutMenu(): { items: MenuItem[]; dialog: ReactNode } {
  const { t } = useTranslation()
  const logout = useLogout()
  const [asking, setAsking] = useState(false)
  const items: MenuItem[] = [
    { id: 'logout-separator', kind: 'separator', label: '' },
    { id: 'logout', label: t('session.logout'), icon: LogOut, onSelect: () => setAsking(true) },
  ]
  const dialog = (
    <ConfirmDialog
      open={asking}
      onClose={() => setAsking(false)}
      title={t('session.confirmTitle')}
      message={t('session.confirmMessage')}
      confirmLabel={t('session.logout')}
      busy={logout.isPending}
      onConfirm={() => logout.mutate('logout')}
    />
  )
  return { items, dialog }
}
