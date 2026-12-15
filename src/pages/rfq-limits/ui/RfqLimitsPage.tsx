import type { ScreenProps } from '@/shared/routes/screens'
import { ScreenWorkspace } from '@/features/workspace-layout'
import { BreachesPanel, LimitsPanel } from '@/widgets/rfq-limits-panels'
import { RfqTabs } from '@/widgets/rfq-tabs'
import { RFQ_LIMITS_LAYOUT } from '../config/layout'

/**
 * RFQ LIM (spec, screen 22: "maximum face amount per request and per day set by each
 * organisation"; eighth version, ROADMAP decision 103): the Middle Office sets the organisation's
 * limits and its traders', and reads the requests refused for one.
 */
export function RfqLimitsPage({ screenId }: ScreenProps) {
  const panels = { limits: <LimitsPanel />, breaches: <BreachesPanel /> }
  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 px-2 pt-2 empty:hidden">
        <RfqTabs />
      </div>
      <div className="min-h-0 flex-1">
        <ScreenWorkspace screenId={screenId} defaultLayout={RFQ_LIMITS_LAYOUT} panels={panels} />
      </div>
    </div>
  )
}
