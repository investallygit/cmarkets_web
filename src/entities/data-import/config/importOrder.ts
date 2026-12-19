import type { ImportType } from '@/shared/api/contracts'

/**
 * The order of the uploads (ROADMAP decision 121, step 106): a file whose rows name a security, an
 * index, a bond, an ETF or an auction waits for the file that lists it, as CMarket.Api's checks
 * refuse a row naming what it does not hold yet ("Unknown security SEMC" on a site without the
 * demo). Within a step, the order shown.
 */
export const IMPORT_STEPS = [
  {
    id: 'reference',
    types: ['session-calendar', 'securities', 'bond-master', 'etf-profiles'],
  },
  { id: 'indices', types: ['index-list', 'index-constituents'] },
  { id: 'prices', types: ['history', 'daily-prices', 'index-history', 'indices', 'etf-nav'] },
  {
    id: 'details',
    types: [
      'corporate-actions',
      'financial-statements',
      'descriptions',
      'corporate-events',
      'bond-ratings',
      'payment-incidents',
    ],
  },
  {
    id: 'anyTime',
    types: [
      'auctions',
      'auction-noncomp',
      'auction-calendar',
      'cemac-sov-yields',
      'cemac-bond-index',
      'commodity-prices',
      'macro',
      'beac-policy',
      'beac-operations',
      'interbank-rates',
      'monetary-aggregates',
      'sovereign-ratings',
    ],
  },
] as const satisfies readonly { id: string; types: readonly ImportType[] }[]

export type ImportStepId = (typeof IMPORT_STEPS)[number]['id']

/** Securities or bonds: what a price, a member or a corporate action names by its code. */
const LISTED: readonly ImportType[] = ['securities', 'bond-master']

/**
 * What a file needs published before it, as CMarket.Api checks its rows: each entry one of its
 * files (Securities or the Bond list), every entry needed.
 */
export const IMPORT_NEEDS: Readonly<
  Partial<Record<ImportType, readonly (readonly ImportType[])[]>>
> = {
  // A computed index's sector is one the Securities file listed.
  'index-list': [['securities']],
  'index-constituents': [['index-list'], LISTED],
  history: [LISTED],
  'daily-prices': [LISTED],
  'index-history': [['index-list']],
  indices: [['index-list']],
  'etf-nav': [['etf-profiles']],
  'corporate-actions': [['securities']],
  'financial-statements': [['securities']],
  descriptions: [['securities', 'bond-master', 'etf-profiles']],
  'corporate-events': [LISTED],
  'bond-ratings': [['bond-master']],
  // A BTA or an OTA: listed by the Bond list, or by its auction's result.
  'payment-incidents': [['bond-master', 'auctions']],
  // A round of an auction whose result is published.
  'auction-noncomp': [['auctions']],
}

/** The files whose rules the guide spells out: those the others wait for, and the prices. */
export type RuledImportType = (typeof IMPORT_STEPS)[0 | 1 | 2]['types'][number]

export const RULED_IMPORT_TYPES: readonly RuledImportType[] = [
  ...IMPORT_STEPS[0].types,
  ...IMPORT_STEPS[1].types,
  ...IMPORT_STEPS[2].types,
]
