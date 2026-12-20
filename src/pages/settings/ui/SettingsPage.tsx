import { hasPlan, useCurrentUser } from '@/entities/session'
import { usePaymentOptions } from '@/entities/subscription'
import { ScreenWorkspace } from '@/features/workspace-layout'
import { PanelLoading } from '@/shared/ui/StatusViews'
import { AccountSecurityPanel } from '@/widgets/account-security-panel'
import { InvoicesPanel } from '@/widgets/invoices-panel'
import { OrganizationPanel } from '@/widgets/organization-panel'
import { ProfilePanel } from '@/widgets/profile-panel'
import { SubscriptionPanel } from '@/widgets/subscription-panel'
import { WalletPanel } from '@/widgets/wallet-panel'
import {
  NO_BALANCE_SETTINGS_LAYOUT,
  NO_PLAN_SETTINGS_LAYOUT,
  SETTINGS_LAYOUT,
} from '../config/layout'

/**
 * CFG screen (spec sections 6 and 10): the profile and its security, the subscription and its
 * invoices, the balance that pays them (ROADMAP step 84), the organisation and its members; an
 * account without a plan, the SVT, has neither subscription, balance nor invoices (ROADMAP
 * decision 16). The balance shows only where the settings offer it (GET /payments/options): not on
 * the pre-production, which has no Payment Hub (ROADMAP step 114).
 */
export function SettingsPage() {
  const user = useCurrentUser()
  const paying = hasPlan(user.accountType)
  const options = usePaymentOptions()
  if (paying && options.isPending) return <PanelLoading />
  const balance = paying && (options.isError || !!options.data?.methods.includes('balance'))
  const panels = {
    profile: <ProfilePanel />,
    security: <AccountSecurityPanel />,
    ...(paying && { subscription: <SubscriptionPanel /> }),
    ...(balance && { wallet: <WalletPanel /> }),
    organization: <OrganizationPanel />,
    ...(paying && { invoices: <InvoicesPanel /> }),
  }
  return (
    <ScreenWorkspace
      screenId="CFG"
      defaultLayout={
        !paying ? NO_PLAN_SETTINGS_LAYOUT : balance ? SETTINGS_LAYOUT : NO_BALANCE_SETTINGS_LAYOUT
      }
      panels={panels}
    />
  )
}
