import type { ScreenPanel } from '@/features/workspace-layout'

/**
 * RFQ LIM (eighth version, ROADMAP step 92) has no mockup: the limits on the left, their breaches
 * on the right, under the RFQ's tabs (12 x 26 grid).
 */
export const RFQ_LIMITS_LAYOUT: readonly ScreenPanel[] = [
  { i: 'limits', name: 'rfqLimits', x: 0, y: 0, w: 7, h: 26, minW: 4, minH: 8 },
  { i: 'breaches', name: 'rfqLimitBreaches', x: 7, y: 0, w: 5, h: 26, minW: 3, minH: 6 },
]
