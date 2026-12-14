import { Eye, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useCurrentUser, viewAs } from '@/entities/session'
import type { MenuItem } from '@/shared/ui/menu'

/**
 * The user menu's "View CMarkets as" (ROADMAP step 89): the Admin and the Data admin choose an
 * account type and see its menu and screens, read only, or come back to their own. None for the
 * other types, whose list from the server is empty.
 */
export function useViewAsMenuItems(): MenuItem[] {
  const { t } = useTranslation()
  const user = useCurrentUser()
  if (user.viewAsRoles.length === 0) return []
  const own = user.viewedFrom ?? user.accountType
  const viewing = user.viewedFrom !== null

  return [
    { id: 'view-as-separator', kind: 'separator', label: '' },
    { id: 'view-as', kind: 'label', label: t('viewAs.menu') },
    {
      id: 'view-as-own',
      label: t('viewAs.own', { type: t(`accountTypes.${own}`) }),
      icon: UserRound,
      checked: !viewing,
      radio: true,
      onSelect: () => {
        if (viewing) viewAs(null)
      },
    },
    ...user.viewAsRoles.map((role) => ({
      id: `view-as-${role}`,
      label: t('viewAs.role', { type: t(`accountTypes.${role}`) }),
      icon: Eye,
      checked: viewing && user.accountType === role,
      radio: true,
      onSelect: () => {
        if (!viewing || user.accountType !== role) viewAs(role)
      },
    })),
  ]
}
