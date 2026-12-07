import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { RfqDraftDto, RfqOrgCriteria } from '@/shared/api/contracts'
import { rfqApi, type RfqOrgQuery } from '@/shared/api/endpoints'
import { rfqKeys } from './queries'

/** RFQ ORG's queries (screen 22c, step 72), under the RFQ's keys: its events read them again. */
export const rfqOrgKeys = {
  all: ['rfq', 'org'] as const,
  summary: (criteria: RfqOrgCriteria) => ['rfq', 'org', 'summary', criteria] as const,
  list: (query: RfqOrgQuery) => ['rfq', 'org', 'list', query] as const,
  byTrader: (period: Pick<RfqOrgCriteria, 'from' | 'to'>) =>
    ['rfq', 'org', 'by-trader', period] as const,
  timeline: (id: string) => ['rfq', 'org', 'timeline', id] as const,
}

/** GET /rfq/org/summary: the six indicators of the period. */
export function useRfqOrgSummary(criteria: RfqOrgCriteria) {
  return useQuery({
    queryKey: rfqOrgKeys.summary(criteria),
    queryFn: ({ signal }) => rfqApi.orgSummary(criteria, signal),
    placeholderData: keepPreviousData,
  })
}

/** GET /rfq/org: a page of the rows the filters keep, the last page kept while the next comes. */
export function useRfqOrg(query: RfqOrgQuery) {
  return useQuery({
    queryKey: rfqOrgKeys.list(query),
    queryFn: ({ signal }) => rfqApi.org(query, signal),
    placeholderData: keepPreviousData,
  })
}

/** GET /rfq/org/by-trader: each trader over the period. */
export function useRfqOrgByTrader(period: Pick<RfqOrgCriteria, 'from' | 'to'>) {
  return useQuery({
    queryKey: rfqOrgKeys.byTrader(period),
    queryFn: ({ signal }) => rfqApi.orgByTrader(period, signal),
    placeholderData: keepPreviousData,
  })
}

/** GET /rfq/{id}/timeline: the row picked's tracking and agreements. */
export function useRfqTimeline(id: string | null) {
  return useQuery({
    queryKey: rfqOrgKeys.timeline(id ?? ''),
    queryFn: ({ signal }) => rfqApi.timeline(id!, signal),
    enabled: id !== null,
  })
}

/** GET /rfq/org/export: a Blob, XLSX, of every row the filters keep. */
export function useExportRfqOrg() {
  return useMutation({ mutationFn: (query: RfqOrgQuery) => rfqApi.exportOrg(query) })
}

/** GET /rfq/{id}/agreements.pdf: its agreements' tickets in one Blob; a ticket made now shows. */
export function useDownloadRfqAgreements() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => rfqApi.agreementsPdf(id),
    onSuccess: (_blob, id) =>
      void queryClient.invalidateQueries({ queryKey: rfqOrgKeys.timeline(id) }),
  })
}

/** POST /rfq/{id}/duplicate: a draft of the same fields; the drafts and RFQ ORG read again. */
export function useDuplicateRfq() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => rfqApi.duplicate(id),
    onSuccess: (draft) => {
      // At once in the drafts the new request reads, which opens it from `?draft=`.
      queryClient.setQueryData<RfqDraftDto[]>(rfqKeys.drafts(), (drafts) =>
        drafts ? [draft, ...drafts.filter((candidate) => candidate.id !== draft.id)] : drafts,
      )
      void queryClient.invalidateQueries({ queryKey: rfqKeys.drafts() })
      void queryClient.invalidateQueries({ queryKey: rfqOrgKeys.all })
    },
  })
}
