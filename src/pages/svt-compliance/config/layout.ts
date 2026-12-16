import type { ScreenPanel } from '@/features/workspace-layout'

/**
 * Screen 47 mockup (spec section 9, the screen 45 image, bottom) in grid units, 12 columns x 26
 * rows, under the State and period filters (ROADMAP step 97):
 *
 *   the counters and the alert
 *   the weekly report        | the quarterly report
 *   the submission history   | the contacts and commitments
 */
export const SVT_COMPLIANCE_LAYOUT: readonly ScreenPanel[] = [
  { i: 'counters', name: 'svtComplianceCounters', x: 0, y: 0, w: 12, h: 5, minW: 4, minH: 3 },
  { i: 'weekly', name: 'svtWeeklyReport', x: 0, y: 5, w: 7, h: 12, minW: 5, minH: 6 },
  { i: 'quarterly', name: 'svtQuarterlyReport', x: 7, y: 5, w: 5, h: 12, minW: 3, minH: 6 },
  { i: 'history', name: 'svtReportHistory', x: 0, y: 17, w: 7, h: 9, minW: 4, minH: 4 },
  { i: 'commitments', name: 'svtCommitments', x: 7, y: 17, w: 5, h: 9, minW: 3, minH: 5 },
]
