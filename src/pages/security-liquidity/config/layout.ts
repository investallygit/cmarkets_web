import type { ScreenPanel } from '@/features/workspace-layout'

/**
 * LIQ, the screen 38 mockup (seventh version) in grid units, 12 columns, under the indicators:
 *
 *   BVMAC shares                         | position exit calculator
 *   government securities and bonds     | value traded per session
 *   liquidity score calculation         | my portfolio liquidity
 */
export const LIQ_LAYOUT: readonly ScreenPanel[] = [
  { i: 'equities', name: 'liqEquities', x: 0, y: 0, w: 8, h: 12, minW: 5, minH: 6 },
  { i: 'exit', name: 'liqExit', x: 8, y: 0, w: 4, h: 12, minW: 3, minH: 8 },
  { i: 'bonds', name: 'liqBonds', x: 0, y: 12, w: 8, h: 10, minW: 5, minH: 6 },
  { i: 'sessions', name: 'liqSessions', x: 8, y: 12, w: 4, h: 10, minW: 3, minH: 6 },
  { i: 'score', name: 'liqScore', x: 0, y: 22, w: 8, h: 8, minW: 4, minH: 5 },
  { i: 'portfolio', name: 'liqPortfolio', x: 8, y: 22, w: 4, h: 8, minW: 3, minH: 5 },
]
