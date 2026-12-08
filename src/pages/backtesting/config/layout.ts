import type { ScreenPanel } from '@/features/workspace-layout'

/**
 * BT, the screen 39 mockup (seventh version) in grid units, 12 columns, under the indicators:
 *
 *   test settings | portfolio value            | annual returns
 *                 | contribution by holding    | realism checks
 */
export const BT_LAYOUT: readonly ScreenPanel[] = [
  { i: 'settings', name: 'btSettings', x: 0, y: 0, w: 3, h: 24, minW: 3, minH: 10 },
  { i: 'value', name: 'btValue', x: 3, y: 0, w: 6, h: 14, minW: 4, minH: 8 },
  { i: 'annual', name: 'btAnnual', x: 9, y: 0, w: 3, h: 14, minW: 3, minH: 6 },
  { i: 'contributions', name: 'btContributions', x: 3, y: 14, w: 6, h: 10, minW: 4, minH: 5 },
  { i: 'realism', name: 'btRealism', x: 9, y: 14, w: 3, h: 10, minW: 3, minH: 5 },
]
