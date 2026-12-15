import { useQueryClient } from '@tanstack/react-query'
import { useRfqEvent } from '@/shared/realtime'
import { svtQuoteKeys } from './queries'

/**
 * The quotes' events of /hubs/rfq (screen 45, ROADMAP step 94), which every reader of the RFQ
 * receives: a quote posted, amended, expired, withdrawn or dealt on reads the tab again. Mounted
 * once by the app shell.
 */
export function useSvtQuoteSync() {
  const queryClient = useQueryClient()
  const refresh = () => void queryClient.invalidateQueries({ queryKey: svtQuoteKeys.all })
  useRfqEvent('QuotePosted', refresh)
  useRfqEvent('QuoteUpdated', refresh)
  useRfqEvent('QuoteWithdrawn', refresh)
  useRfqEvent('QuoteHit', refresh)
}
