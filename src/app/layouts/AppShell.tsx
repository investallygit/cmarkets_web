import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'
import { useAlertRealtimeSync } from '@/entities/alert'
import { useAuctionRealtimeSync } from '@/entities/auction'
import { useBacktestRealtimeSync } from '@/entities/backtest'
import { useBeacRealtimeSync } from '@/entities/beac'
import { useCalendarRealtimeSync } from '@/entities/calendar-event'
import { useDebtRealtimeSync } from '@/entities/debt'
import { usePaymentIncidentRealtimeSync } from '@/entities/payment-incident'
import { useBondScreenerRealtimeSync } from '@/entities/bond'
import { useEtfRealtimeSync } from '@/entities/etf'
import { useChatRealtimeSync } from '@/entities/conversation'
import { useDataImportRealtimeSync } from '@/entities/data-import'
import { useExportRealtimeSync } from '@/entities/data-export'
import { useMarketRealtimeSync } from '@/entities/market'
import { useNewsRealtimeSync } from '@/entities/news'
import { useStatementRealtimeSync } from '@/entities/news-statement'
import { usePublicationRealtimeSync, usePurchaseFollowUp } from '@/entities/publication'
import { useNotificationRealtimeSync } from '@/entities/notification'
import { useQuoteRealtimeSync } from '@/entities/quote'
import { usePolicyRateRealtimeSync } from '@/entities/rate'
import { useRfqTradingSync } from '@/entities/rfq'
import { useRfqAgreementSync } from '@/entities/rfq-agreement'
import { usePostTradeSync } from '@/entities/post-trade'
import { useSvtQuoteSync } from '@/entities/svt-quote'
import { useSecurityRealtimeSync } from '@/entities/security'
import { mayWriteMessages, useMe, useProfilePreferences } from '@/entities/session'
import { holdsRfqKey, useRfqRealtimeSync } from '@/entities/svt-link'
import { useWalletRealtimeSync } from '@/entities/wallet'
import { useYieldCurveRealtimeSync } from '@/entities/yield-curve'
import { CardPaymentReturn } from '@/features/card-payment-return'
import { InactivityLogout } from '@/features/log-out'
import { AlertDialogHost } from '@/features/manage-alerts'
import { WatchlistDialogHost } from '@/features/manage-watchlists'
import { TopUpDialogHost } from '@/features/top-up-wallet'
import { ViewAsBanner } from '@/features/view-as-role'
import { useNoBrowserTranslation } from '@/shared/lib/useNoBrowserTranslation'
import { TableExportContext } from '@/shared/ui/tableExport'
import { Toaster } from '@/shared/ui/Toaster'
import { SideMenu } from '@/widgets/side-menu'
import { StatusBar } from '@/widgets/status-bar'
import { TickerTape } from '@/widgets/ticker-tape'
import { TopBar } from '@/widgets/top-bar'
import { FullScreenStatus } from './FullScreenStatus'

/**
 * Layout shared by all screens (spec section 8): top bar 40 px, ticker tape 24 px,
 * left menu, workspace, status bar 22 px.
 */
export function AppShell() {
  const { t } = useTranslation()
  const me = useMe()
  useProfilePreferences(me.data)
  useQuoteRealtimeSync()
  useMarketRealtimeSync()
  useNewsRealtimeSync()
  usePublicationRealtimeSync()
  usePurchaseFollowUp()
  useNotificationRealtimeSync()
  useStatementRealtimeSync()
  useAlertRealtimeSync()
  useSecurityRealtimeSync()
  useAuctionRealtimeSync()
  useBeacRealtimeSync()
  useCalendarRealtimeSync()
  useDebtRealtimeSync()
  usePaymentIncidentRealtimeSync()
  usePolicyRateRealtimeSync()
  useYieldCurveRealtimeSync()
  useBondScreenerRealtimeSync()
  useEtfRealtimeSync()
  useDataImportRealtimeSync()
  useExportRealtimeSync()
  useBacktestRealtimeSync()
  useWalletRealtimeSync()
  // The second hub, of the messaging, for the users who write to others. Neither it nor the RFQ's
  // while an employee views CMarkets as another type: a hub answers the user's own type, and the
  // view only reads (ROADMAP step 89).
  const ownType = me.data && !me.data.viewedFrom
  useChatRealtimeSync(ownType ? mayWriteMessages(me.data) : false, me.data?.id)
  useRfqRealtimeSync(ownType ? holdsRfqKey(me.data) : false)
  useRfqTradingSync()
  useRfqAgreementSync()
  useSvtQuoteSync()
  usePostTradeSync()
  // The terminal speaks French and English itself (spec section 7), and its live figures must not
  // freeze under a translation of the browser.
  useNoBrowserTranslation()

  if (me.isPending) return <FullScreenStatus kind="loading" />
  if (me.isError) {
    return (
      <FullScreenStatus
        kind="error"
        message={t('app.sessionError')}
        onRetry={() => void me.refetch()}
      />
    )
  }

  return (
    // Spec section 12: Students cannot export tables.
    <TableExportContext.Provider value={me.data.permissions.includes('analysis:export')}>
      <div
        className={clsx(
          'grid h-full grid-cols-[auto_minmax(0,1fr)]',
          // An Admin or a Data admin viewing CMarkets as another type: its banner above the top bar.
          me.data.viewedFrom
            ? 'grid-rows-[auto_40px_24px_minmax(0,1fr)_22px]'
            : 'grid-rows-[40px_24px_minmax(0,1fr)_22px]',
        )}
      >
        {me.data.viewedFrom && <ViewAsBanner className="col-span-2" />}
        <TopBar className="col-span-2" />
        <div className="col-span-2 min-w-0 border-b bg-app">
          <TickerTape />
        </div>
        <SideMenu />
        <main className="min-h-0 min-w-0 overflow-hidden bg-app">
          <Outlet />
        </main>
        <StatusBar className="col-span-2" />
      </div>
      {/* Forms opened from the right-click menu of any security. */}
      <WatchlistDialogHost />
      <AlertDialogHost />
      {/* The top-up form, opened by CFG's balance or a payment the balance does not cover. */}
      <TopUpDialogHost />
      {/* The payer back from Stripe's page after paying a plan or a publication by card. */}
      <CardPaymentReturn />
      <InactivityLogout />
      <Toaster />
    </TableExportContext.Provider>
  )
}
