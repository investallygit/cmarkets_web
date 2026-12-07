import type { ScreenPanel } from '@/features/workspace-layout'

/**
 * Screen 22c mockup (spec section 9) in grid units, 12 columns x 26 rows, under the RFQ's tabs:
 *
 *   the six indicators
 *   filters and the organisation's requests | the request picked
 *   filters and the organisation's requests | by trader
 */
export const RFQ_ORG_LAYOUT: readonly ScreenPanel[] = [
  { i: 'indicators', name: 'rfqOrgIndicators', x: 0, y: 0, w: 12, h: 4, minW: 6, minH: 3 },
  { i: 'requests', name: 'rfqOrgRequests', x: 0, y: 4, w: 8, h: 22, minW: 5, minH: 8 },
  { i: 'detail', name: 'rfqOrgDetail', x: 8, y: 4, w: 4, h: 13, minW: 3, minH: 8 },
  { i: 'byTrader', name: 'rfqOrgByTrader', x: 8, y: 17, w: 4, h: 9, minW: 3, minH: 5 },
]
