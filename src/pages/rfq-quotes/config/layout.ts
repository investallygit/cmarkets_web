import type { ScreenPanel } from '@/features/workspace-layout'

/**
 * Screen 45 mockup (spec section 9) in grid units, 12 columns x 26 rows, under the RFQ's tabs:
 *
 *   the counters
 *   the quotes, their filters   | the deal on a firm quote
 *                               | the depth of the line
 */
export const RFQ_QUOTES_LAYOUT: readonly ScreenPanel[] = [
  { i: 'counters', name: 'rfqQuoteCounters', x: 0, y: 0, w: 12, h: 4, minW: 4, minH: 3 },
  { i: 'quotes', name: 'rfqQuotes', x: 0, y: 4, w: 8, h: 22, minW: 5, minH: 8 },
  { i: 'deal', name: 'rfqQuoteDeal', x: 8, y: 4, w: 4, h: 14, minW: 3, minH: 8 },
  { i: 'depth', name: 'rfqQuoteDepth', x: 8, y: 18, w: 4, h: 8, minW: 3, minH: 5 },
]
