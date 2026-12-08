import { useTranslation } from 'react-i18next'
import { Navigate, useParams } from 'react-router'
import { useCommodity } from '@/entities/commodity'
import { useSecurityProfile } from '@/entities/security'
import { ModuleLocked, useCurrentUser } from '@/entities/session'
import { useSymbolSubscription } from '@/shared/realtime'
import { isSecurityFunction, securityPath, type SecurityFunction } from '@/shared/routes/paths'
import { hasProfileTab } from '@/shared/routes/profiles'
import { PanelEmpty, PanelError, PanelLoading } from '@/shared/ui/StatusViews'
import { BondProfileHeader } from '@/widgets/bond-profile-panels'
import { CommodityListPanel, CommodityProfileHeader } from '@/widgets/commodity-profile-panels'
import { EtfProfileHeader } from '@/widgets/etf-profile-panels'
import { SecurityHeader } from '@/widgets/security-header'
import { TAB_CODES, TAB_PERMISSIONS } from '../config/tabs'
import { useListedCommodity, type ProfiledSecurity } from '../model/profiledSecurity'
import { BondTab, type BondFunction } from './BondTab'
import { CommodityTab, type CommodityFunction } from './CommodityTab'
import { EquityTab, type EquityFunction } from './EquityTab'
import { EtfTab, type EtfFunction } from './EtfTab'
import { LiquidityTab } from './LiquidityTab'
import { SecurityTabs } from './SecurityTabs'
import { SharedTab, type SharedFunction } from './SharedTab'

/** Tabs of the Analysis module, as EQS and BP (spec section 6). */
const ANALYSIS_TABS: ReadonlySet<SecurityFunction> = new Set(['fa', 'liq', 'bp'])

const isShared = (fn: SecurityFunction): fn is SharedFunction =>
  fn === 'n' || fn === 'doc' || fn === 'ana'

/**
 * The security profile, DES and the other tabs of spec section 9: GET /securities/{id} answers
 * the security's type, which opens the profile of that type (SECURITY_PROFILES): screen 2 for an
 * equity, screen 20 for a bond, screen 19 for an ETF, screen 21 for a commodity, with the list of
 * every series on its left. Its header, its tabs, then the panels of the tab.
 * /securities/{id}/{tab}; ?doc= and ?article= open a document or an article.
 */
export function SecurityProfilePage() {
  const { securityId = '', fn } = useParams()
  const profile = useSecurityProfile(securityId)
  const listed = useListedCommodity(securityId)
  // Real-time quotes of this security while the profile is open.
  useSymbolSubscription([securityId])

  if (!isSecurityFunction(fn)) return <Navigate to={securityPath(securityId)} replace />
  if (profile.isPending) {
    // Another series of CMDTY's list: its profile loads panel by panel, beside the list.
    return listed ? <CommodityProfile fn={fn} security={listed} /> : <PanelLoading />
  }
  if (profile.isError) {
    return <PanelError error={profile.error} onRetry={() => void profile.refetch()} />
  }

  const security = profile.data
  if (security.type === 'commodity') return <CommodityProfile fn={fn} security={security} />
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-col gap-2 px-2 pt-2">
        {security.type === 'bond' ? (
          <BondProfileHeader profile={security} />
        ) : security.type === 'etf' ? (
          <EtfProfileHeader profile={security} />
        ) : (
          <SecurityHeader profile={security} analysis={fn === 'fa'} />
        )}
        <SecurityTabs security={security} />
      </div>
      <div className="min-h-0 flex-1">
        <ProfileTab key={fn} fn={fn} security={security} />
      </div>
    </div>
  )
}

/**
 * Screen 21: the list of every series on the left, as the mockup draws it (above the profile on a
 * narrow screen), then the commodity's header, its tabs and the panels of the tab.
 */
function CommodityProfile({ fn, security }: { fn: SecurityFunction; security: ProfiledSecurity }) {
  // CMP starts with the series the statistics correlate it with: known once the profile is.
  const reference = useCommodity(security.id).data?.statistics.correlation1y?.code ?? null
  return (
    <div className="flex h-full flex-col lg:flex-row">
      <div className="h-72 shrink-0 px-2 pt-2 lg:h-full lg:w-80 lg:pb-2 lg:pr-0">
        <CommodityListPanel selected={security.id} />
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 flex-col gap-2 px-2 pt-2">
          <CommodityProfileHeader code={security.id} />
          <SecurityTabs security={security} />
        </div>
        <div className="min-h-0 flex-1">
          {/* CMP starts again with each series and once its reference is known; the other tabs stay
              as they are. */}
          <ProfileTab
            key={fn === 'cmp' ? `cmp-${security.id}-${reference ?? ''}` : fn}
            fn={fn}
            security={security}
            reference={reference}
          />
        </div>
      </div>
    </div>
  )
}

function ProfileTab({
  fn,
  security,
  reference = null,
}: {
  fn: SecurityFunction
  security: ProfiledSecurity
  reference?: string | null
}) {
  const { t } = useTranslation()
  const user = useCurrentUser()

  if (!hasProfileTab(security.type, fn)) {
    return (
      <PanelEmpty
        message={t('security.notApplicable', { code: TAB_CODES[fn], security: security.code })}
      />
    )
  }
  if (ANALYSIS_TABS.has(fn) && !user.modules.includes('analysis')) {
    return <ModuleLocked module="analysis" />
  }
  // A tab whose figures the account type may not read, opened by its address (B21).
  const needed = TAB_PERMISSIONS[fn]
  if (needed && !user.permissions.includes(needed)) {
    return <PanelEmpty message={t('security.notAllowed', { code: TAB_CODES[fn] })} />
  }
  if (isShared(fn)) return <SharedTab fn={fn} security={security} />
  if (fn === 'liq') return <LiquidityTab security={security} />
  if (security.type === 'commodity') {
    return <CommodityTab fn={fn as CommodityFunction} security={security} reference={reference} />
  }
  if (security.type === 'bond') return <BondTab fn={fn as BondFunction} security={security} />
  if (security.type === 'etf') return <EtfTab fn={fn as EtfFunction} security={security} />
  return <EquityTab fn={fn as EquityFunction} security={security} />
}
