import { useQueryClient } from '@tanstack/react-query'
import { useRealtimeEvent } from '@/shared/realtime'
import { walletKeys } from './queries'

/**
 * WalletChanged: the client's balance was topped up or paid, or the Payment Hub told of a
 * transfer (ROADMAP step 84): the balance, its ledger and the checkouts read it again, in every
 * tab. Mounted once by the app shell.
 */
export function useWalletRealtimeSync() {
  const queryClient = useQueryClient()
  useRealtimeEvent('WalletChanged', () => {
    void queryClient.invalidateQueries({ queryKey: walletKeys.all })
  })
}
