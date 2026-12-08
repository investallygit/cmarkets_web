import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import type { FinancialsStatement, StatementModel, StatementPeriod } from '@/shared/api/contracts'
import { analysisApi } from '@/shared/api/endpoints'

/** Fiscal years shown by the statements (spec section 9, screen 3). */
const STATEMENT_YEARS = 5
/** Accounts change once a year; ratios move with the price. */
const ACCOUNTS_STALE_MS = 60 * 60_000
const RATIOS_STALE_MS = 60_000

export const fundamentalsKeys = {
  all: ['fundamentals'] as const,
  ratios: (id: string) => [...fundamentalsKeys.all, 'ratios', id] as const,
  financials: (id: string) => [...fundamentalsKeys.all, 'financials', id] as const,
  statement: (id: string, query: FinancialsView) =>
    [...fundamentalsKeys.financials(id), query] as const,
  source: (id: string) => [...fundamentalsKeys.financials(id), 'source'] as const,
  summary: (id: string) => [...fundamentalsKeys.all, 'summary', id] as const,
  comparison: (ids: readonly string[]) =>
    [...fundamentalsKeys.all, 'comparison', [...ids].sort().join(',')] as const,
  listedBanks: () => [...fundamentalsKeys.all, 'listed-banks'] as const,
}

/** GET /securities/{id}/ratios: an equity's ratios and its sector's averages. */
export function useRatios(securityId: string | undefined) {
  return useQuery({
    queryKey: fundamentalsKeys.ratios(securityId ?? ''),
    queryFn: ({ signal }) => analysisApi.ratios(securityId ?? '', signal),
    enabled: Boolean(securityId),
    staleTime: RATIOS_STALE_MS,
  })
}

/** What the FA statements panel shows: a statement or the ratios, a period, adjusted or not. */
export interface FinancialsView {
  statement: FinancialsStatement
  period: StatementPeriod
  /** The figures as published, the ◆ adjustments left out. */
  published: boolean
  /** An earlier version of a year in its column; null for the versions published. */
  version: string | null
  /** The template; the issuer's when left out. */
  model?: StatementModel
}

/** GET /securities/{id}/financials: five years (or half-years) of a statement or of the ratios. */
export function useFinancials(securityId: string | undefined, view: FinancialsView) {
  return useQuery({
    queryKey: fundamentalsKeys.statement(securityId ?? '', view),
    queryFn: ({ signal }) =>
      analysisApi.financials(securityId ?? '', { ...view, years: STATEMENT_YEARS }, signal),
    enabled: Boolean(securityId),
    staleTime: ACCOUNTS_STALE_MS,
    placeholderData: keepPreviousData,
  })
}

/** GET /securities/{id}/financials/source: the latest year's audit, report and the next accounts. */
export function useFinancialSource(securityId: string | undefined) {
  return useQuery({
    queryKey: fundamentalsKeys.source(securityId ?? ''),
    queryFn: ({ signal }) => analysisApi.financialSource(securityId ?? '', signal),
    enabled: Boolean(securityId),
    staleTime: ACCOUNTS_STALE_MS,
  })
}

/** GET /securities/{id}/summary: the FA header at the last fixing price. */
export function useSecuritySummary(securityId: string | undefined) {
  return useQuery({
    queryKey: fundamentalsKeys.summary(securityId ?? ''),
    queryFn: ({ signal }) => analysisApi.summary(securityId ?? '', signal),
    enabled: Boolean(securityId),
    staleTime: RATIOS_STALE_MS,
  })
}

/**
 * GET /analysis/compare?ids=: the ratios of a peer group. Cached by the group, whatever the
 * order, so selecting another member does not load it again.
 */
export function useComparison(ids: readonly string[]) {
  return useQuery({
    queryKey: fundamentalsKeys.comparison(ids),
    queryFn: ({ signal }) => analysisApi.compare([...ids].sort(), signal),
    enabled: ids.length > 0,
    staleTime: RATIOS_STALE_MS,
    placeholderData: keepPreviousData,
  })
}

/** GET /analysis/compare?model=bank: every listed bank's latest year (screen 37). */
export function useListedBanks(enabled = true) {
  return useQuery({
    queryKey: fundamentalsKeys.listedBanks(),
    queryFn: ({ signal }) => analysisApi.listedBanks(signal),
    enabled,
    staleTime: ACCOUNTS_STALE_MS,
  })
}

/** GET /securities/{id}/financials/reports/{reportId}: the audited report's PDF. */
export function useDownloadAuditReport() {
  return useMutation({
    mutationFn: ({ securityId, reportId }: { securityId: string; reportId: string }) =>
      analysisApi.financialReport(securityId, reportId),
  })
}
