import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { walletsApi } from '@/shared/api/endpoints'
import { shortfall } from '../lib/wallet'

export const walletKeys = {
  all: ['wallet'] as const,
  current: () => [...walletKeys.all, 'current'] as const,
  entries: (page: number) => [...walletKeys.all, 'entries', page] as const,
}

/** Lines of the ledger a page of CFG's balance shows. */
export const WALLET_PAGE_SIZE = 10

/**
 * GET /wallet: the balance, the reference and where to send money (ROADMAP step 84). Read again
 * when the hub credits it (WalletChanged) and after a payment from it.
 */
export function useWallet() {
  return useQuery({
    queryKey: walletKeys.current(),
    queryFn: ({ signal }) => walletsApi.wallet(signal),
  })
}

/**
 * What the balance can pay (ROADMAP step 84): null while it loads, then what it lacks for `amount`
 * (zero when it covers it). A checkout or a purchase from the balance waits for it to cover.
 */
export function useBalanceShortfall(amount: number): number | null {
  const wallet = useWallet()
  return wallet.data ? shortfall(wallet.data.balance, amount) : null
}

/** GET /wallet/entries: a page of the ledger, newest first. */
export function useWalletEntries(page: number) {
  return useQuery({
    queryKey: walletKeys.entries(page),
    queryFn: ({ signal }) => walletsApi.entries(page, WALLET_PAGE_SIZE, signal),
    placeholderData: keepPreviousData,
  })
}

/** DELETE /wallet/numbers/{number}: a number that should no longer name the client to the hub. */
export function useRemoveWalletNumber() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: walletsApi.removeNumber,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: walletKeys.current() }),
  })
}

/** POST /wallet/simulated-top-ups: the demo's transfer, which the played hub credits shortly. */
export function useSimulateTopUp() {
  return useMutation({ mutationFn: walletsApi.simulateTopUp })
}
