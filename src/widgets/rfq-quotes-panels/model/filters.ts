/** The quote type filter: both, firm only (the "Firm only" button), indicative only. */
export type QuoteKind = 'all' | 'firm' | 'indicative'

export interface QuoteFilters {
  type: '' | 'BTA' | 'OTA'
  country: string
  svt: string
  kind: QuoteKind
}

export const NO_QUOTE_FILTERS: QuoteFilters = { type: '', country: '', svt: '', kind: 'all' }
