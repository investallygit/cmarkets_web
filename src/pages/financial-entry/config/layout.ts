import type { ScreenPanel } from '@/features/workspace-layout'

/**
 * IMP FIN (seventh version, screen 36's entry steps): the reports and the entries on the left, the
 * entry open on the right, a bank's prudential ratios under it (screen 37) (12 x 26).
 */
export const FINANCIAL_ENTRY_LAYOUT: readonly ScreenPanel[] = [
  { i: 'reports', name: 'auditReports', x: 0, y: 0, w: 4, h: 13, minW: 3, minH: 8 },
  { i: 'entries', name: 'statementEntries', x: 0, y: 13, w: 4, h: 13, minW: 3, minH: 8 },
  { i: 'entry', name: 'statementEntry', x: 4, y: 0, w: 8, h: 17, minW: 5, minH: 12 },
  { i: 'prudential', name: 'bankPrudential', x: 4, y: 17, w: 8, h: 9, minW: 4, minH: 6 },
]
