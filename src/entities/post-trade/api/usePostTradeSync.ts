import { useQueryClient } from '@tanstack/react-query'
import { useRfqEvent } from '@/shared/realtime'
import { postTradeKeys } from './queries'

/**
 * RFQ PTM's events of /hubs/rfq (screen 46, ROADMAP steps 95 and 96), which reach both parties'
 * organisations: a back office's decision, an instruction issued, a CRCT status read the tab again;
 * an agreement concluded or rejected adds or leaves a row; a statement imported with breaks reads
 * the reconciliation again. Mounted once by the app shell.
 */
export function usePostTradeSync() {
  const queryClient = useQueryClient()
  const refresh = () => void queryClient.invalidateQueries({ queryKey: postTradeKeys.all })
  useRfqEvent('BackOfficeConfirmed', refresh)
  useRfqEvent('InstructionIssued', refresh)
  useRfqEvent('SettlementUpdated', refresh)
  useRfqEvent('AgreementConcluded', refresh)
  useRfqEvent('BreakDetected', refresh)
}
