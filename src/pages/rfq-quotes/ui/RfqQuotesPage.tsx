import { useCallback } from 'react'
import { useSvtQuotes } from '@/entities/svt-quote'
import { ScreenWorkspace } from '@/features/workspace-layout'
import type { SvtQuoteDto } from '@/shared/api/contracts'
import type { ScreenProps } from '@/shared/routes/screens'
import { useSearchParamsUpdate, withParams } from '@/shared/routes/useSearchParamsUpdate'
import {
  DealPanel,
  DepthPanel,
  NO_QUOTE_FILTERS,
  QuoteCountersPanel,
  QuotesPanel,
  type QuoteFilters,
  type QuoteKind,
} from '@/widgets/rfq-quotes-panels'
import { RfqTabs } from '@/widgets/rfq-tabs'
import { RFQ_QUOTES_LAYOUT } from '../config/layout'

const KINDS: readonly QuoteKind[] = ['all', 'firm', 'indicative']

/**
 * Screen 45, RFQ QTE (spec section 9, eighth version; ROADMAP step 94): the SVTs' quotes, their
 * counters, the deal on a firm one and the depth of its line, live on /hubs/rfq. The filters and
 * the quote picked live in the address, so that a reload or a link shows the same; a quote that
 * ends (dealt in full, withdrawn, expired) leaves the deal panel empty.
 */
export function RfqQuotesPage({ screenId }: ScreenProps) {
  const [params, updateParams] = useSearchParamsUpdate()
  const kind = params.get('kind')
  const type = params.get('type')
  const filters: QuoteFilters = {
    type: type === 'BTA' || type === 'OTA' ? type : '',
    country: params.get('country') ?? '',
    svt: params.get('svt') ?? '',
    kind: KINDS.find((candidate) => candidate === kind) ?? NO_QUOTE_FILTERS.kind,
  }
  const selectedId = params.get('quote')
  // Every live quote, the list's own when it is unfiltered: the one picked as it stands now.
  const live = useSvtQuotes({})
  const selected = live.data?.find((quote) => quote.id === selectedId) ?? null
  const select = useCallback(
    (quote: SvtQuoteDto) => updateParams((current) => withParams(current, { quote: quote.id })),
    [updateParams],
  )

  const panels = {
    counters: <QuoteCountersPanel />,
    quotes: (
      <QuotesPanel
        filters={filters}
        onFiltersChange={(next) =>
          updateParams((current) =>
            withParams(current, {
              type: next.type,
              country: next.country,
              svt: next.svt,
              kind: next.kind === 'all' ? '' : next.kind,
            }),
          )
        }
        selectedId={selectedId}
        onSelect={select}
      />
    ),
    deal: <DealPanel quote={selected} />,
    depth: <DepthPanel securityId={selected?.security.id ?? null} />,
  }

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 px-2 pt-2 empty:hidden">
        <RfqTabs />
      </div>
      <div className="min-h-0 flex-1">
        <ScreenWorkspace screenId={screenId} defaultLayout={RFQ_QUOTES_LAYOUT} panels={panels} />
      </div>
    </div>
  )
}
