import type { Paged, SimulatedTopUpDto, WalletDto, WalletEntryDto } from '../contracts'
import { answer, route, send } from './define'

/**
 * CMarket.Api/Controllers/Wallets: the client's balance, topped up through the Payment Hub
 * (ROADMAP step 84). The hub's own routes there (/api/payment-hub/v1) are called by the hub only.
 */
export const walletsRoutes = {
  wallet: route('GET', '/wallet', answer<WalletDto>()),
  entries: route('GET', '/wallet/entries', answer<Paged<WalletEntryDto>>()),
  removeNumber: route('DELETE', '/wallet/numbers/{number}'),
  simulateTopUp: route('POST', '/wallet/simulated-top-ups', answer<SimulatedTopUpDto>()),
}

export const walletsApi = {
  /** The balance, opened on the first read with the client's reference. */
  wallet: (signal?: AbortSignal) => send(walletsRoutes.wallet, { signal }),
  /** The ledger, newest first. */
  entries: (page: number, pageSize: number, signal?: AbortSignal) =>
    send(walletsRoutes.entries, { query: { page, pageSize }, signal }),
  /** A number that should no longer name the client to the hub, in E.164. */
  removeNumber: (number: string) => send(walletsRoutes.removeNumber, { params: { number } }),
  /** The demo's transfer, credited after a few seconds by the hub the API plays (202). */
  simulateTopUp: (amount: number) => send(walletsRoutes.simulateTopUp, { body: { amount } }),
}
