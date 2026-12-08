import type { ScreenPanel } from '@/features/workspace-layout'

/**
 * Screen 3 mockup (spec section 9; redrawn in the third version) in grid units, 12 columns x 26
 * rows:
 *
 *   criteria | results     results
 *   criteria | description description
 *   criteria | comparison | statements
 *
 * "statements" links to the FA tab of the row selected (seventh version, screen 36).
 */
export const EQUITY_SCREENER_LAYOUT: readonly ScreenPanel[] = [
  { i: 'criteria', name: 'criteria', x: 0, y: 0, w: 3, h: 26, minW: 2, minH: 10 },
  { i: 'results', name: 'screenerResults', x: 3, y: 0, w: 9, h: 7, minW: 4, minH: 5 },
  { i: 'description', name: 'securityDescription', x: 3, y: 7, w: 9, h: 4, minW: 3, minH: 3 },
  { i: 'comparison', name: 'comparison', x: 3, y: 11, w: 4, h: 15, minW: 3, minH: 8 },
  { i: 'statements', name: 'statements', x: 7, y: 11, w: 5, h: 15, minW: 3, minH: 4 },
]
