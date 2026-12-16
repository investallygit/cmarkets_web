import { useCallback } from 'react'
import { POST_TRADE_STAGES } from '@/entities/post-trade'
import { ScreenWorkspace } from '@/features/workspace-layout'
import type { PostTradeRowDto } from '@/shared/api/contracts'
import type { ScreenProps } from '@/shared/routes/screens'
import { useSearchParamsUpdate, withParams } from '@/shared/routes/useSearchParamsUpdate'
import {
  PostTradeAgreementsPanel,
  PostTradeContractNotesPanel,
  PostTradeCountersPanel,
  PostTradeDetailPanel,
  PostTradeReconciliationPanel,
  type PostTradeFilters,
} from '@/widgets/rfq-post-trade-panels'
import { RfqTabs } from '@/widgets/rfq-tabs'
import { RFQ_POST_TRADE_LAYOUT } from '../config/layout'

const DAY = /^\d{4}-\d{2}-\d{2}$/

/**
 * Screen 46, RFQ PTM (spec section 9, eighth version; ROADMAP steps 95 and 96): the organisation's
 * concluded agreements from its back offices' confirmations to their settlement at the CRCT, the
 * reconciliation of its CRCT statements and its contract notes, live on /hubs/rfq. The filters and the agreement picked live in the address, so that a reload or a
 * link shows the same.
 */
export function RfqPostTradePage({ screenId }: ScreenProps) {
  const [params, updateParams] = useSearchParamsUpdate()
  const stage = params.get('stage')
  const from = params.get('from')
  const to = params.get('to')
  const filters: PostTradeFilters = {
    stage: POST_TRADE_STAGES.find((candidate) => candidate === stage) ?? '',
    from: from && DAY.test(from) ? from : null,
    to: to && DAY.test(to) ? to : null,
  }
  const selectedId = params.get('agreement')
  const select = useCallback(
    (row: PostTradeRowDto) => updateParams((current) => withParams(current, { agreement: row.id })),
    [updateParams],
  )

  const panels = {
    counters: <PostTradeCountersPanel />,
    agreements: (
      <PostTradeAgreementsPanel
        filters={filters}
        onFiltersChange={(next) =>
          updateParams((current) =>
            withParams(current, { stage: next.stage, from: next.from ?? '', to: next.to ?? '' }),
          )
        }
        selectedId={selectedId}
        onSelect={select}
      />
    ),
    instruction: <PostTradeDetailPanel id={selectedId} />,
    reconciliation: <PostTradeReconciliationPanel />,
    notes: <PostTradeContractNotesPanel onSelect={select} />,
  }

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 px-2 pt-2 empty:hidden">
        <RfqTabs />
      </div>
      <div className="min-h-0 flex-1">
        <ScreenWorkspace
          screenId={screenId}
          defaultLayout={RFQ_POST_TRADE_LAYOUT}
          panels={panels}
        />
      </div>
    </div>
  )
}
