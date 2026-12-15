import type {
  RfqAccount,
  RfqClientCategory,
  RfqEndClientDto,
  RfqInstrument,
} from '@/shared/api/contracts'

/** "Own account or a client's" (screen 22, eighth version; ROADMAP decision 100). */
export const ACCOUNTS: readonly RfqAccount[] = ['own', 'thirdParty']

/** "Bank, insurer, fund, pension fund, company, individual". */
export const CLIENT_CATEGORIES: readonly RfqClientCategory[] = [
  'bank',
  'insurer',
  'fund',
  'pensionFund',
  'company',
  'individual',
]

/** A client resident outside the CEMAC. */
export const NON_RESIDENT = 'NR' as const

/** The residences offered: the six CEMAC states by their two-letter codes, then non-resident. */
export const RESIDENCES = ['CM', 'GA', 'CG', 'TD', 'CF', 'GQ', NON_RESIDENT] as const

export type Residence = (typeof RESIDENCES)[number]

export const isResidence = (code: string): code is Residence =>
  (RESIDENCES as readonly string[]).includes(code)

/** The end client as the forms hold it: each field empty until chosen. */
export interface EndClientEntry {
  account: RfqAccount | ''
  clientCategory: RfqClientCategory | ''
  clientResidence: string
}

export const NO_END_CLIENT: EndClientEntry = {
  account: '',
  clientCategory: '',
  clientResidence: '',
}

/** The entry's end client once its three fields are chosen; null while one is missing. */
export function endClientOf(entry: EndClientEntry): RfqEndClientDto | null {
  return entry.account && entry.clientCategory && entry.clientResidence
    ? { account: entry.account, category: entry.clientCategory, residence: entry.clientResidence }
    : null
}

/**
 * The lots of the government securities (Regulation No. 03/19, art. 4; ROADMAP decision 98): a
 * BTA's face amount a multiple of XAF 1,000,000, an OTA's of XAF 10,000. A request by criteria
 * that accepts BTAs (both kinds, or BTAs alone) is in a BTA's lots, as the server asks.
 */
export const LOTS: Readonly<Record<RfqInstrument, number>> = { BTA: 1_000_000, OTA: 10_000 }

export function lotOf(instrument: RfqInstrument | null): number {
  return instrument === 'OTA' ? LOTS.OTA : LOTS.BTA
}

/** The lot of a request by criteria, from the kinds it accepts (none: both). */
export function criteriaLot(securityTypes: readonly RfqInstrument[]): number {
  return securityTypes.length === 1 && securityTypes[0] === 'OTA' ? LOTS.OTA : LOTS.BTA
}

/** A whole number of lots. */
export function fitsLot(amount: number, lot: number): boolean {
  return amount > 0 && Number.isInteger(amount / lot)
}
