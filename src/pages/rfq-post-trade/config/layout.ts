import type { ScreenPanel } from '@/features/workspace-layout'

/**
 * Screen 46 mockup (spec section 9, the screen 45 image, middle) in grid units, 12 columns x 26
 * rows, under the RFQ's tabs; the reconciliation and the contract notes take the bottom (ROADMAP
 * step 96):
 *
 *   the counters
 *   the agreements in post-trade  | the CRCT matching instruction
 *   the reconciliation            | the contract notes
 */
export const RFQ_POST_TRADE_LAYOUT: readonly ScreenPanel[] = [
  { i: 'counters', name: 'rfqPostTradeCounters', x: 0, y: 0, w: 12, h: 4, minW: 4, minH: 3 },
  { i: 'agreements', name: 'rfqPostTradeAgreements', x: 0, y: 4, w: 8, h: 13, minW: 5, minH: 6 },
  { i: 'instruction', name: 'rfqPostTradeInstruction', x: 8, y: 4, w: 4, h: 13, minW: 3, minH: 6 },
  {
    i: 'reconciliation',
    name: 'rfqPostTradeReconciliation',
    x: 0,
    y: 17,
    w: 8,
    h: 9,
    minW: 5,
    minH: 5,
  },
  { i: 'notes', name: 'rfqPostTradeNotes', x: 8, y: 17, w: 4, h: 9, minW: 3, minH: 5 },
]
