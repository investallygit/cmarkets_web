import { lazy, Suspense, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { tradesAtFixing } from '@/entities/security'
import { ScreenWorkspace } from '@/features/workspace-layout'
import type { SecurityProfileDto } from '@/shared/api/contracts'
import type { SecurityFunction } from '@/shared/routes/paths'
import { PanelLoading } from '@/shared/ui/StatusViews'
import { DividendsPanel } from '@/widgets/dividends-panel'
import { Dialog } from '@/shared/ui/Dialog'
import {
  CashFlowPanel,
  DataSourcePanel,
  KeyRatiosPanel,
  RevenueMarginPanel,
  StatementsPanel,
} from '@/widgets/financial-analysis-panels'
import { KeyDataPanel } from '@/widgets/key-data-panel'
import { PriceChartPanel } from '@/widgets/price-chart-panel'
import { RecentSessionsPanel } from '@/widgets/recent-sessions-panel'
import { SecurityDescriptionPanel } from '@/widgets/security-description-panel'
import { SecurityDocumentsPanel } from '@/widgets/security-documents-panel'
import { ShareholdersPanel } from '@/widgets/shareholders-panel'
import { defaultLayout, layoutKey } from '../config/layouts'

// The comparison's chart library loads when FA's "Compare with peers (RV)" opens it.
const FundamentalsComparison = lazy(() =>
  import('./FundamentalsComparison').then((module) => ({
    default: module.FundamentalsComparison,
  })),
)

export type EquityFunction = Extract<SecurityFunction, 'des' | 'gp' | 'fa' | 'dvd' | 'hds'>

/**
 * Screen 2, an equity's own tabs: DES as its mockup of the fifth version (the closing prices, the
 * description, the prices of recent sessions, key data, dividends, documents and news), GP, FA as
 * screen 36 (the statements, the key ratios, revenue and net margin, the cash flow and the data's
 * source, "Compare with peers (RV)" opening EQS's comparison), DVD and HDS.
 */
export function EquityTab({ fn, security }: { fn: EquityFunction; security: SecurityProfileDto }) {
  const { t } = useTranslation()
  const { id, type, currency, code } = security
  const [comparing, setComparing] = useState(false)
  const chart = (variant: 'compact' | 'full') => (
    <PriceChartPanel
      securityId={id}
      code={code}
      securityType={type}
      currency={currency}
      variant={variant}
      atFixing={tradesAtFixing(security)}
    />
  )
  const keyData = <KeyDataPanel profile={security} />
  const panels: Record<EquityFunction, Record<string, ReactNode>> = {
    des: {
      chart: chart('compact'),
      description: <SecurityDescriptionPanel id={id} code={code} screen="DES" />,
      sessions: <RecentSessionsPanel profile={security} />,
      keydata: keyData,
      income: <DividendsPanel securityId={id} />,
      documents: <SecurityDocumentsPanel securityId={id} />,
    },
    gp: { chart: chart('full') },
    fa: {
      statements: <StatementsPanel securityId={id} code={code} />,
      keyRatios: <KeyRatiosPanel securityId={id} />,
      revenue: <RevenueMarginPanel securityId={id} code={code} />,
      cashFlow: <CashFlowPanel securityId={id} />,
      source: <DataSourcePanel securityId={id} onCompare={() => setComparing(true)} />,
    },
    dvd: {
      dividends: <DividendsPanel securityId={id} variant="full" />,
      keydata: keyData,
      chart: chart('compact'),
    },
    hds: {
      shareholders: <ShareholdersPanel securityId={id} />,
      keydata: keyData,
      chart: chart('compact'),
    },
  }
  return (
    <>
      <ScreenWorkspace
        screenId={layoutKey(fn, type)}
        defaultLayout={defaultLayout(fn, type)}
        panels={panels[fn]}
      />
      {fn === 'fa' && (
        <Dialog
          open={comparing}
          onClose={() => setComparing(false)}
          title={t('fa.dataSource.compareTitle', { code })}
          width={960}
        >
          <div className="h-[32rem]">
            <Suspense fallback={<PanelLoading />}>
              {comparing && <FundamentalsComparison security={security} />}
            </Suspense>
          </div>
        </Dialog>
      )}
    </>
  )
}
