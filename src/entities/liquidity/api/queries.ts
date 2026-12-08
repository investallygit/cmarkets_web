import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { LiquidityExitInput, LiquidityPeriod } from '@/shared/api/contracts'
import { analysisApi, portfoliosApi } from '@/shared/api/endpoints'

/** The scores change once an evening, after the fixing (spec section 14.8). */
const STALE = 10 * 60_000

export const liquidityKeys = {
  all: ['liquidity'] as const,
  summary: (months: LiquidityPeriod) => [...liquidityKeys.all, 'summary', months] as const,
  equities: (months: LiquidityPeriod) => [...liquidityKeys.all, 'equities', months] as const,
  bonds: (months: LiquidityPeriod) => [...liquidityKeys.all, 'bonds', months] as const,
  sessions: (id: string, count: number) => [...liquidityKeys.all, 'sessions', id, count] as const,
  exit: (input: LiquidityExitInput) => [...liquidityKeys.all, 'exit', input] as const,
  portfolio: (id: string) => [...liquidityKeys.all, 'portfolio', id] as const,
}

/** GET /liquidity/summary: LIQ's indicators (screen 38). */
export function useLiquiditySummary(months: LiquidityPeriod) {
  return useQuery({
    queryKey: liquidityKeys.summary(months),
    queryFn: ({ signal }) => analysisApi.liquiditySummary(months, signal),
    staleTime: STALE,
  })
}

/** GET /liquidity/equities: BVMAC's shares by score. */
export function useLiquidityEquities(months: LiquidityPeriod) {
  return useQuery({
    queryKey: liquidityKeys.equities(months),
    queryFn: ({ signal }) => analysisApi.liquidityEquities(months, signal),
    staleTime: STALE,
  })
}

/** GET /liquidity/bonds: the government securities traded on the RFQ and BVMAC's bonds. */
export function useLiquidityBonds(months: LiquidityPeriod) {
  return useQuery({
    queryKey: liquidityKeys.bonds(months),
    queryFn: ({ signal }) => analysisApi.liquidityBonds(months, signal),
    staleTime: STALE,
  })
}

/** GET /liquidity/{id}/sessions: a security's value traded over its last sessions. */
export function useLiquiditySessions(id: string | null, count = 60) {
  return useQuery({
    queryKey: liquidityKeys.sessions(id ?? '', count),
    queryFn: ({ signal }) => analysisApi.liquiditySessions(id ?? '', count, signal),
    enabled: id !== null,
    staleTime: STALE,
  })
}

/**
 * POST /liquidity/exit: the exit calculator, which reads and changes nothing; asked again as the
 * inputs change, the last answer shown meanwhile.
 */
export function useLiquidityExit(input: LiquidityExitInput | null) {
  return useQuery({
    queryKey: liquidityKeys.exit(input ?? { securityId: '', position: 0 }),
    queryFn: ({ signal }) => analysisApi.liquidityExit(input!, signal),
    enabled: input !== null,
    placeholderData: keepPreviousData,
    staleTime: STALE,
  })
}

/** GET /portfolios/{id}/liquidity: LIQ's "My portfolio liquidity". */
export function usePortfolioLiquidity(id: string | null) {
  return useQuery({
    queryKey: liquidityKeys.portfolio(id ?? ''),
    queryFn: ({ signal }) => portfoliosApi.liquidity(id ?? '', signal),
    enabled: id !== null,
    staleTime: 60_000,
  })
}
