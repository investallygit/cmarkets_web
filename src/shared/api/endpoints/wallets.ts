import type {
  CardTopUpDto,
  CardTopUpStatusDto,
  Paged,
  SimulatedTopUpDto,
  WalletDto,
  WalletEntryDto,
} from '../contracts'
import { answer, route, send } from './define'

/**
 * CMarket.Api/Controllers/Wallets: the client's balance, topped up through the Payment Hub by mobile
 * money or card (ROADMAP steps 84 and 85). The hub's own routes there (/api/payment-hub/v1) are
 * called by the hub only.
 */
export const walletsRoutes = {
  wallet: route('GET', '/wallet', answer<WalletDto>()),
  entries: route('GET', '/wallet/entries', answer<Paged<WalletEntryDto>>()),
  removeNumber: route('DELETE', '/wallet/numbers/{number}'),
  simulateTopUp: route('POST', '/wallet/simulated-top-ups', answer<SimulatedTopUpDto>()),
  openCardTopUp: route('POST', '/wallet/card-top-ups', answer<CardTopUpDto>()),
  cardTopUp: route('GET', '/wallet/card-top-ups/{topUpId}', answer<CardTopUpStatusDto>()),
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
  /** A card top-up: Stripe's page, which brings the client back to `returnPath` of this site. */
  openCardTopUp: (amount: number, returnPath: string) =>
    send(walletsRoutes.openCardTopUp, { body: { amount, returnPath } }),
  /** Where a card top-up stands, as the client comes back from Stripe's page. */
  cardTopUp: (topUpId: string, signal?: AbortSignal) =>
    send(walletsRoutes.cardTopUp, { params: { topUpId }, signal }),
}
