import { useCallback } from 'react'
import { ScreenWorkspace } from '@/features/workspace-layout'
import { useSearchParamsUpdate, withParams } from '@/shared/routes/useSearchParamsUpdate'
import {
  AuditReportsPanel,
  BankPrudentialPanel,
  FreeFloatPanel,
  StatementEntriesPanel,
  StatementEntryPanel,
} from '@/widgets/financial-entry-panels'
import { FINANCIAL_ENTRY_LAYOUT } from '../config/layout'

/**
 * IMP FIN, the Data admin's audited accounts (screen 36's entry, ROADMAP decision 72): the audited
 * reports (AUDITED_REPORT), the entries of FIN_STATEMENTS and the one open (?entry=), checked,
 * then approved by another Data admin; a bank's prudential ratios (BANK_PRUDENTIAL, screen 37); the shares' free float (LIQ, screen 38).
 */
export function FinancialEntryPage() {
  const [params, updateParams] = useSearchParamsUpdate()
  const entryId = params.get('entry')
  const open = useCallback(
    (id: string | null) => updateParams((current) => withParams(current, { entry: id ?? '' })),
    [updateParams],
  )
  const panels = {
    reports: <AuditReportsPanel />,
    entries: <StatementEntriesPanel selectedId={entryId} onSelect={open} />,
    entry: <StatementEntryPanel entryId={entryId} onClosed={() => open(null)} />,
    prudential: <BankPrudentialPanel />,
    freeFloat: <FreeFloatPanel />,
  }
  return (
    <ScreenWorkspace screenId="IMPFIN" defaultLayout={FINANCIAL_ENTRY_LAYOUT} panels={panels} />
  )
}
