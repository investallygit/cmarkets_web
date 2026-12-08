// LIQ (screen 38, seventh version; ROADMAP step 77 and decision 74): CMarket.Api's
// Controllers/Analysis/LiquidityController, the portfolio's liquidity and the Data admin's free
// float. The figures of spec section 14.8, worked out each evening after the fixing.

/** The periods LIQ offers, in months; 3 by default. */
export type LiquidityPeriod = 1 | 3 | 12

/** Where a security's liquidity is measured: BVMAC's sessions, or the RFQ's agreements. */
export type LiquidityMarket = 'bvmac' | 'rfq'

/** A score's colour: green from 75, amber 50 to 75, red below 50. */
export type LiquidityBand = 'green' | 'amber' | 'red'

/** The score's three components: F in percent, sV and sI from 0 to 100. */
export interface LiquidityPartsDto {
  frequencyPct: number
  valueScore: number
  impactScore: number
}

export interface LiquidityLeaderDto {
  securityId: string
  code: string
  score: number
}

/** GET /liquidity/summary: BVMAC's shares together, and the RFQ's agreements concluded. */
export interface LiquiditySummaryDto {
  /** The latest session worked out; null before the first calculation. */
  asOf: string | null
  periodMonths: LiquidityPeriod
  sessions: number
  /** The value BVMAC's shares trade a session together, in XAF. */
  averageValue: number
  tradedSessionsPct: number
  mostLiquid: LiquidityLeaderDto | null
  leastLiquid: LiquidityLeaderDto | null
  rfqAgreements: number
}

export interface LiquidityEquityDto {
  securityId: string
  code: string
  name: string
  sector: string
  sessions: number
  sessionsTraded: number
  averageVolume: number
  /** V: XAF a session, the sessions without a trade counting nothing. */
  averageValue: number
  /** Null without a free float entered. */
  freeFloatTurnoverPct: number | null
  /** Amihud's ratio, bp a million traded. */
  impactBp: number | null
  sessionsFor100M: number | null
  score: number
  band: LiquidityBand
  parts: LiquidityPartsDto
}

export interface LiquidityEquitiesDto {
  asOf: string | null
  periodMonths: LiquidityPeriod
  items: LiquidityEquityDto[]
}

/** A government security (its RFQ agreements) or a BVMAC bond (its sessions, each a fixing). */
export interface LiquidityBondDto {
  securityId: string
  code: string
  name: string
  market: LiquidityMarket
  trades: number
  /** The face traded, in XAF. */
  nominal: number
  sessions: number
  sessionsTraded: number
  priceGapBp: number | null
  score: number
  band: LiquidityBand
  parts: LiquidityPartsDto
}

export interface LiquidityBondsDto {
  asOf: string | null
  periodMonths: LiquidityPeriod
  items: LiquidityBondDto[]
}

export interface LiquiditySessionDto {
  date: string
  /** XAF traded; the face for an RFQ security. */
  value: number
  volume: number
  traded: boolean
}

/** GET /liquidity/{id}/sessions?n=60. */
export interface LiquiditySessionsDto {
  securityId: string
  code: string
  market: LiquidityMarket
  averageValue: number
  untraded: number
  sessions: LiquiditySessionDto[]
}

/** POST /liquidity/exit. */
export interface LiquidityExitInput {
  securityId: string
  position: number
  participationPct?: number
  period?: string
}

export interface LiquidityExitDto {
  securityId: string
  code: string
  periodMonths: LiquidityPeriod
  price: number
  position: number
  participationPct: number
  averageVolume: number
  /** Q: the position in shares (bonds, francs of face on the RFQ). */
  quantity: number
  /** q: what a session absorbs at the participation asked. */
  perSession: number
  /** Null when nothing traded over the period. */
  sessions: number | null
  weekPct: number
  monthPct: number
  quarterPct: number
}

export interface LiquidityHorizonDto {
  sessions: number
  sellablePct: number
}

/** BVMAC's volumes, or ADMCFG's horizon for government securities, ETFs and other listings. */
export type PortfolioLiquidityRule = 'volume' | 'horizon'

export interface PortfolioLiquidityLineDto {
  securityId: string
  code: string
  value: number
  rule: PortfolioLiquidityRule
  sessions: number | null
}

/** GET /portfolios/{id}/liquidity. */
export interface PortfolioLiquidityDto {
  portfolioId: string
  name: string
  currency: string
  asOf: string | null
  liquidWithinSessions: number
  horizons: LiquidityHorizonDto[]
  lines: PortfolioLiquidityLineDto[]
}

/** GET /data/financials/free-float: a BVMAC share and its free float, in percent of its capital. */
export interface FreeFloatDto {
  securityId: string
  code: string
  name: string
  sharesOutstanding: number | null
  freeFloatPct: number | null
}
