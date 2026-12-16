import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { PostTradeQuery, PostTradeSettlementInput } from '@/shared/api/contracts'
import { postTradeApi } from '@/shared/api/endpoints'

/**
 * Under the RFQ's keys (`['rfq']`): what reads the whole RFQ again reads the post-trade too; an
 * agreement's CRCT status shows on RFQ AGR as well (its cancellation reads it).
 */
export const postTradeKeys = {
  all: ['rfq', 'post-trade'] as const,
  summary: () => ['rfq', 'post-trade', 'summary'] as const,
  list: (query: PostTradeQuery) => ['rfq', 'post-trade', 'list', query] as const,
  detail: (id: string) => ['rfq', 'post-trade', 'detail', id] as const,
}

/** RFQ AGR's keys, which a status keyed in changes too (its detail's CRCT status). */
const agreementsKey = ['rfq', 'agreements'] as const

/** GET /posttrade/summary: the tab's counters. */
export function usePostTradeSummary() {
  return useQuery({
    queryKey: postTradeKeys.summary(),
    queryFn: ({ signal }) => postTradeApi.summary(signal),
  })
}

/** GET /posttrade/agreements: the organisation's agreements in post-trade, filtered. */
export function usePostTradeAgreements(query: PostTradeQuery) {
  return useQuery({
    queryKey: postTradeKeys.list(query),
    queryFn: ({ signal }) => postTradeApi.agreements(query, signal),
  })
}

/** GET /posttrade/agreements/{id}: the agreement picked. */
export function usePostTradeAgreement(id: string | null) {
  return useQuery({
    queryKey: postTradeKeys.detail(id ?? ''),
    queryFn: ({ signal }) => postTradeApi.agreement(id!, signal),
    enabled: id !== null,
  })
}

/** A change of an agreement: the tab read again, and RFQ AGR's detail. */
function useRefresh() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: postTradeKeys.all })
    void queryClient.invalidateQueries({ queryKey: agreementsKey })
  }
}

/** POST /posttrade/agreements/{id}/confirm: a signatory confirms its party's terms. */
export function useConfirmPostTrade() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: string) => postTradeApi.confirm(id),
    onSettled: refresh,
  })
}

/** POST /posttrade/agreements/{id}/reject: with its reason. */
export function useRejectPostTrade() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => postTradeApi.reject(id, reason),
    onSettled: refresh,
  })
}

/** POST /posttrade/agreements/{id}/instruction: a new version after the CRCT's rejection. */
export function useReissueInstruction() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: string) => postTradeApi.reissue(id),
    onSettled: refresh,
  })
}

/** PUT /posttrade/agreements/{id}/settlement: a CRCT status keyed in. */
export function useKeySettlement() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: PostTradeSettlementInput }) =>
      postTradeApi.settlement(id, input),
    onSettled: refresh,
  })
}

/** POST /posttrade/settlement/import: a file of statuses, all rows or none. */
export function useImportSettlement() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (file: File) => postTradeApi.importSettlement(file),
    onSuccess: refresh,
  })
}

/** GET /posttrade/settlement/template: the statuses' template, a Blob. */
export function useSettlementTemplate() {
  return useMutation({
    mutationFn: (format: 'csv' | 'xlsx') => postTradeApi.settlementTemplate(format),
  })
}

/** GET /posttrade/agreements/{id}/instruction.pdf or .xlsx: the instruction's latest version. */
export function useInstructionFile() {
  return useMutation({
    mutationFn: ({ id, format }: { id: string; format: 'pdf' | 'xlsx' }) =>
      postTradeApi.instruction(id, format),
  })
}

/** GET /posttrade/agreements/export: the list as a workbook. */
export function useExportPostTrade() {
  return useMutation({
    mutationFn: (query: PostTradeQuery) => postTradeApi.exportAgreements(query),
  })
}
